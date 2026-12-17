// OGL scene for the plate (DESIGN-DIRECTION-v2 section 4.2). OGL is imported per module
// (`ogl/src/core/Renderer.js` and friends), never the whole library: that is 16.5 KB gz against
// 39.1 KB. One renderer, one program, one mesh, one draw call.
import { Camera } from 'ogl/src/core/Camera.js';
import { Geometry } from 'ogl/src/core/Geometry.js';
import { Mesh } from 'ogl/src/core/Mesh.js';
import { Program } from 'ogl/src/core/Program.js';
import { Renderer } from 'ogl/src/core/Renderer.js';
import { Transform } from 'ogl/src/core/Transform.js';
import { buildFox } from './fox.ts';

/**
 * Context attributes. `preserveDrawingBuffer` is only on for the poster bake, which reads the
 * pixels back; the live canvas never needs it.
 */
const attributes = (preserve: boolean): WebGLContextAttributes => ({
  alpha: true,
  antialias: true,
  premultipliedAlpha: true,
  preserveDrawingBuffer: preserve,
  powerPreference: 'low-power',
});

export type Light = [number, number, number];
/** Turn pose in radians: `y` is the turn, `x` the nod. */
export interface Pose {
  y: number;
  x: number;
}

/** The pose and light the poster is baked at. The live canvas settles on the same frame. */
export const REST_POSE: Readonly<Pose> = { y: -0.38, x: 0.06 };
export const REST_LIGHT: Readonly<Light> = [-0.45, 0.7, 0.85];

export interface SceneOptions {
  /** device pixel ratio cap, already clamped by the controller */
  dpr: number;
  /** keep the drawing buffer readable; only the poster bake needs it */
  preserve?: boolean;
}

export interface Scene {
  /** triangle count, available after `load()` */
  triangles: number;
  load(): void;
  resize(width: number, height: number): void;
  setDpr(dpr: number): void;
  render(pose: Pose, light: Light): void;
  dispose(): void;
}

const vertex = /* glsl */ `#version 300 es
in vec3 position; in vec3 normal; in vec3 color;
uniform mat4 modelViewMatrix; uniform mat4 projectionMatrix; uniform mat3 normalMatrix;
out vec3 vN; out vec3 vC; out vec3 vV;
void main(){ vN = normalize(normalMatrix * normal); vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`;

const fragment = /* glsl */ `#version 300 es
precision mediump float;
in vec3 vN; in vec3 vC; in vec3 vV; uniform vec3 uLight; out vec4 o;
void main(){
  vec3 n = normalize(vN); float d = max(dot(n, normalize(uLight)), 0.0);
  float rim = pow(1.0 - max(dot(n, normalize(vV)), 0.0), 3.0) * 0.18;
  vec3 c = vC * (0.30 + 0.78 * d) + rim * vec3(1.0, 0.86, 0.7);
  o = vec4(c, 1.0);
}`;

/**
 * Phase 1 of init: context and camera. Returns null, with no console output and no throw, when
 * WebGL2 is missing: OGL would `console.error` there, which costs Lighthouse best-practices.
 */
export function createScene(canvas: HTMLCanvasElement, opts: SceneOptions): Scene | null {
  if (!canvas.getContext('webgl2', attributes(opts.preserve === true))) return null;
  const renderer = new Renderer({
    canvas,
    dpr: opts.dpr,
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: opts.preserve === true,
    powerPreference: 'low-power',
    webgl: 2,
  });
  const gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);
  const camera = new Camera(gl, { fov: 28, near: 0.5, far: 20 });
  camera.position.set(0, 0.02, 6.4);
  const scene = new Transform();
  let mesh: Mesh | undefined;
  let program: Program | undefined;

  return {
    triangles: 0,
    /** Phase 2: geometry and program objects. The driver defers the GLSL compile to the first draw. */
    load() {
      const fox = buildFox();
      this.triangles = fox.triangles;
      const geometry = new Geometry(gl, {
        position: { size: 3, data: fox.position },
        normal: { size: 3, data: fox.normal },
        color: { size: 3, data: fox.color },
      });
      program = new Program(gl, { vertex, fragment, uniforms: { uLight: { value: [...REST_LIGHT] } } });
      mesh = new Mesh(gl, { geometry, program });
      mesh.setParent(scene);
    },
    resize(width, height) {
      renderer.setSize(width, height);
      // OGL pins the canvas CSS size in px; the stylesheet owns it so the plate stays fluid.
      canvas.style.width = '';
      canvas.style.height = '';
      camera.perspective({ aspect: width / height });
    },
    setDpr(dpr) {
      renderer.dpr = dpr;
    },
    /** Phase 3 is the first call: it links the program and uploads the buffers. */
    render(pose, light) {
      if (!mesh || !program) return;
      mesh.rotation.y = pose.y;
      mesh.rotation.x = pose.x;
      program.uniforms.uLight.value = light;
      renderer.render({ scene, camera });
    },
    dispose() {
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

// Minimal typings for the OGL modules the plate imports one by one (`ogl/src/core/*.js`).
// OGL ships its own types only for the whole-library entry, and the per-module paths would
// resolve to untyped JavaScript. Import the whole library and the bundle grows by ~22 KB gz
// (DESIGN-DIRECTION-v2 section 4.1), so the six classes below are declared by hand.
// Only the members used by scene.ts are listed.

declare module 'ogl/src/core/Transform.js' {
  export class Transform {
    rotation: { x: number; y: number; z: number };
    position: { set(x: number, y: number, z: number): unknown };
    setParent(parent: Transform | null): void;
  }
}

declare module 'ogl/src/core/Camera.js' {
  import type { Transform } from 'ogl/src/core/Transform.js';
  export class Camera extends Transform {
    constructor(gl: WebGL2RenderingContext, options: { fov: number; near: number; far: number });
    perspective(options: { aspect: number }): void;
  }
}

declare module 'ogl/src/core/Renderer.js' {
  import type { Camera } from 'ogl/src/core/Camera.js';
  import type { Transform } from 'ogl/src/core/Transform.js';
  export class Renderer {
    gl: WebGL2RenderingContext;
    dpr: number;
    constructor(options: {
      canvas: HTMLCanvasElement;
      dpr: number;
      alpha: boolean;
      antialias: boolean;
      premultipliedAlpha: boolean;
      preserveDrawingBuffer: boolean;
      powerPreference: WebGLPowerPreference;
      webgl: 1 | 2;
    });
    setSize(width: number, height: number): void;
    render(options: { scene: Transform; camera: Camera }): void;
  }
}

declare module 'ogl/src/core/Geometry.js' {
  export class Geometry {
    constructor(
      gl: WebGL2RenderingContext,
      attributes: Record<string, { size: number; data: Float32Array }>,
    );
  }
}

declare module 'ogl/src/core/Program.js' {
  export class Program {
    uniforms: Record<string, { value: unknown }>;
    constructor(
      gl: WebGL2RenderingContext,
      options: {
        vertex: string;
        fragment: string;
        uniforms: Record<string, { value: unknown }>;
      },
    );
  }
}

declare module 'ogl/src/core/Mesh.js' {
  import type { Geometry } from 'ogl/src/core/Geometry.js';
  import type { Program } from 'ogl/src/core/Program.js';
  import { Transform } from 'ogl/src/core/Transform.js';
  export class Mesh extends Transform {
    constructor(gl: WebGL2RenderingContext, options: { geometry: Geometry; program: Program });
  }
}

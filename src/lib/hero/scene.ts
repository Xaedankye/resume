// OGL scene for the plate (DESIGN-DIRECTION-v2 section 4.2). Import OGL per module
// (`ogl/src/core/Renderer.js` and friends), never the whole library. Implemented by the hero story.

export interface SceneOptions {
  /** device pixel ratio cap, already clamped by the controller */
  dpr: number;
  /** current turn pose in radians */
  rotation: number;
}

export interface Scene {
  load(): void;
  resize(width: number, height: number): void;
  setDpr(dpr: number): void;
  render(): void;
  dispose(): void;
}

/** Returns null, with no console output, when WebGL2 is missing. */
export function createScene(canvas: HTMLCanvasElement, opts: SceneOptions): Scene | null {
  void canvas;
  void opts;
  throw new Error('not implemented: createScene');
}

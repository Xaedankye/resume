// Interaction controller for the plate (DESIGN-DIRECTION-v2 sections 2.4, 4.3, 4.4): visibility
// gate, intro turn, drag and arrow keys, inertia, adaptive DPR. No render loop at rest.
// This is the lazy chunk's entry point. Implemented by the hero story.

export interface HeroController {
  /** Stops the loop, removes listeners and releases the GL context. */
  destroy(): void;
}

export interface HeroControllerOptions {
  /** called when the context is lost or unavailable, so the poster can return */
  onFallback: () => void;
}

export function startHero(plate: HTMLElement, opts: HeroControllerOptions): HeroController {
  void plate;
  void opts;
  throw new Error('not implemented: startHero');
}

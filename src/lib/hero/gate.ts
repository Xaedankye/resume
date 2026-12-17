// Tier gate for the Home plate (DESIGN-DIRECTION-v2 section 4.6). `heroTier` is pure: the caller
// injects the environment, so every branch is testable without a browser. `readHeroEnv` is the
// one function here that touches the browser, and it never creates a WebGL context: it only
// checks that the browser has WebGL2 at all. The context is created later, in the lazy chunk,
// and only for the `full` tier. (The spike probed with a throwaway context, which cost a context
// on every visit, including the visits that were about to get the poster.)

export type HeroTier = 'poster' | 'full';

export interface HeroEnv {
  /** `matchMedia('(prefers-reduced-motion: reduce)').matches` */
  reducedMotion: boolean;
  /** `navigator.connection?.saveData === true` */
  saveData: boolean;
  /** `navigator.deviceMemory`; undefined where the browser does not expose it */
  deviceMemory: number | undefined;
  /** the browser exposes `WebGL2RenderingContext` (no context is created to find out) */
  webgl2: boolean;
}

/** Poster tier creates no context and fetches no hero script. */
export function heroTier(env: HeroEnv): HeroTier {
  if (env.reducedMotion || env.saveData || !env.webgl2) return 'poster';
  if (env.deviceMemory !== undefined && env.deviceMemory < 2) return 'poster';
  return 'full';
}

interface NavigatorHints {
  connection?: { saveData?: boolean };
  deviceMemory?: number;
}

/** Reads the live browser environment. Safe to call only in the browser. */
export function readHeroEnv(): HeroEnv {
  const hints = navigator as Navigator & NavigatorHints;
  return {
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: hints.connection?.saveData === true,
    deviceMemory: hints.deviceMemory,
    webgl2: typeof WebGL2RenderingContext !== 'undefined',
  };
}

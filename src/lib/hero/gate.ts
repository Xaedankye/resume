// Tier gate for the Home plate (DESIGN-DIRECTION-v2 section 4.6). Pure: the caller injects the
// environment, so every branch is testable without a browser.

export type HeroTier = 'poster' | 'full';

export interface HeroEnv {
  /** `matchMedia('(prefers-reduced-motion: reduce)').matches` */
  reducedMotion: boolean;
  /** `navigator.connection?.saveData === true` */
  saveData: boolean;
  /** `navigator.deviceMemory`; undefined where the browser does not expose it */
  deviceMemory: number | undefined;
  /** `canvas.getContext('webgl2')` probe result, taken without logging */
  webgl2: boolean;
}

/** Poster tier creates no context and fetches no hero script. */
export function heroTier(env: HeroEnv): HeroTier {
  if (env.reducedMotion || env.saveData || !env.webgl2) return 'poster';
  if (env.deviceMemory !== undefined && env.deviceMemory < 2) return 'poster';
  return 'full';
}

/** Reads the live browser environment. Implemented by the hero story. */
export function readHeroEnv(): HeroEnv {
  throw new Error('not implemented: readHeroEnv');
}

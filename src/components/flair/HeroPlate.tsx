'use client';

// Fig. 1 plate (DESIGN-DIRECTION-v2 sections 3.1, 4.3 and 4.6).
//
// The server markup is the whole plate with the poster in it, so a page without JS is complete.
// Hydration renders the same markup: every later change (the `live` class, `data-state`) is made
// on the DOM by the controller, never through React state, so there is nothing to mismatch (#418).
//
// Load sequence: START_DELAY_MS after `load`, in idle time, and only once the visitor has been quiet
// for QUIET_MS, the tier gate runs. Only the `full` tier fetches the controller chunk; the `poster`
// tier creates no context and fetches no hero script. The first WebGL context is one long task
// (about 160-220 ms measured on a warm GPU): right after `load` it landed on early clicks, which then
// waited up to 214 ms. The delay moves it past the first moments of a visit, and the quiet check
// keeps it from starting in the middle of a click, key press, scroll or drag.
import { useEffect, useRef } from 'react';
import { heroTier, readHeroEnv } from '@/lib/hero/gate';
import type { HeroController } from '@/lib/hero/controller';

const START_DELAY_MS = 1000;
const QUIET_MS = 400;
const IDLE_TIMEOUT_MS = 2500;
const INPUT_EVENTS = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'touchmove', 'scroll'] as const;

export function HeroPlate({ faces }: { faces: number }) {
  const plate = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = plate.current;
    const canvas = root?.querySelector('canvas');
    if (!root || !canvas) return;
    let cancelled = false;
    let controller: HeroController | undefined;
    let idleHandle: number | undefined;
    let timer: number | undefined;
    let lastInput = -Infinity;

    const noteInput = (): void => {
      lastInput = performance.now();
    };
    for (const type of INPUT_EVENTS) window.addEventListener(type, noteInput, { passive: true, capture: true });

    const boot = (): void => {
      if (cancelled) return;
      if (heroTier(readHeroEnv()) !== 'full') {
        root.dataset.state = 'poster';
        return;
      }
      import('@/lib/hero/controller')
        .then(({ startHero }) => {
          if (cancelled) return;
          controller = startHero(root, { onFallback: () => { root.dataset.state = 'poster'; } });
        })
        .catch(() => { root.dataset.state = 'poster'; });
    };

    // Runs in idle time. While the visitor is still acting, wait out the rest of the quiet window.
    const attempt = (): void => {
      idleHandle = undefined;
      if (cancelled) return;
      const wait = QUIET_MS - (performance.now() - lastInput);
      if (wait > 0) {
        timer = window.setTimeout(schedule, wait);
        return;
      }
      boot();
    };

    function schedule(): void {
      timer = undefined;
      if (cancelled) return;
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(attempt, { timeout: IDLE_TIMEOUT_MS });
      } else {
        timer = window.setTimeout(attempt, 200);
      }
    }

    const onLoad = (): void => {
      timer = window.setTimeout(schedule, START_DELAY_MS);
    };

    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('load', onLoad);
      for (const type of INPUT_EVENTS) window.removeEventListener(type, noteInput, { capture: true });
      if (idleHandle !== undefined) window.cancelIdleCallback(idleHandle);
      if (timer !== undefined) window.clearTimeout(timer);
      controller?.destroy();
    };
  }, []);

  return (
    <figure className="plate row">
      <figcaption className="plate-label">
        <span>Fig. 1</span>
        <span>Folded fox</span>
        <span>{`${faces} faces`}</span>
      </figcaption>
      <div>
        <div className="art" data-plate ref={plate}>
          <picture>
            {/* The poster is the content and the LCP-safe default: a real element with real dimensions. */}
            <img src="/hero/fox-rest.webp" width={260} height={260} alt="" decoding="async" />
          </picture>
          <canvas
            tabIndex={0}
            role="img"
            aria-label="Fig. 1: a folded paper fox head. Drag or use the arrow keys to turn it."
          />
        </div>
        <p className="plate-hint" aria-hidden="true">Drag or arrow keys to turn</p>
      </div>
    </figure>
  );
}

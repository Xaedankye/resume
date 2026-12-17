'use client';

// Fig. 1 plate (DESIGN-DIRECTION-v2 sections 3.1, 4.3 and 4.6).
//
// The server markup is the whole plate with the poster in it, so a page without JS is complete.
// Hydration renders the same markup: every later change (the `live` class, `data-state`) is made
// on the DOM by the controller, never through React state, so there is nothing to mismatch (#418).
//
// Load sequence: after `load`, in idle time, the tier gate runs. Only the `full` tier fetches the
// controller chunk; the `poster` tier creates no context and fetches no hero script.
import { useEffect, useRef } from 'react';
import { heroTier, readHeroEnv } from '@/lib/hero/gate';
import type { HeroController } from '@/lib/hero/controller';

const IDLE_TIMEOUT_MS = 2500;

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

    const schedule = (): void => {
      if (typeof window.requestIdleCallback === 'function') {
        idleHandle = window.requestIdleCallback(boot, { timeout: IDLE_TIMEOUT_MS });
      } else {
        timer = window.setTimeout(boot, 200);
      }
    };

    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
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

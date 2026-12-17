// Interaction controller for the plate (DESIGN-DIRECTION-v2 sections 2.4, 4.3, 4.4): visibility
// gate, intro turn, drag and arrow keys, inertia, adaptive DPR. The render loop exists only while
// the pose is changing: at rest, hidden or offscreen it makes no requestAnimationFrame calls.
// This module is the lazy chunk's entry point; HeroPlate imports it only after the tier gate.
import { createScene, REST_LIGHT, REST_POSE, type Light, type Pose, type Scene } from './scene.ts';

export interface HeroController {
  /** Stops the loop, removes listeners and releases the GL context. */
  destroy(): void;
}

export interface HeroControllerOptions {
  /** called when the context is lost or unavailable, so the poster can return */
  onFallback: () => void;
}

const INTRO_MS = 1600;
const INTRO_TURN = 0.9;
const INTRO_NOD = 0.1;
const IDLE_BEFORE_RETURN_MS = 900;
const MAX_NOD = 0.6;
const SLOW_FRAME_MS = 20;
const FRAME_WINDOW = 30;

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));
/** The turn, wrapped to the nearest equivalent of the rest pose so the return is never a long spin. */
const nearestTurn = (y: number): number => {
  const turn = Math.PI * 2;
  return REST_POSE.y + ((((y - REST_POSE.y) % turn) + turn * 1.5) % turn) - Math.PI;
};
const yieldTask = (): Promise<void> => {
  const scheduler = (globalThis as { scheduler?: { yield?: () => Promise<void> } }).scheduler;
  return scheduler?.yield ? scheduler.yield() : new Promise(resolve => setTimeout(resolve));
};
const maxDpr = (): number => Math.min(window.devicePixelRatio || 1, window.innerWidth > 2560 ? 1.25 : 1.5);

export function startHero(plate: HTMLElement, opts: HeroControllerOptions): HeroController {
  const canvas = plate.querySelector('canvas');
  const abort = new AbortController();
  const { signal } = abort;
  let scene: Scene | null = null;
  let dead = false;
  let size = 0;
  let dpr = 1;
  let visible = false;
  let running = false;
  let raf = 0;
  let introDone = false;
  let introStart = 0;
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let idleSince = 0;
  let lastFrame = 0;
  let ready = false;
  const pose: Pose = { ...REST_POSE };
  const velocity: Pose = { y: 0, x: 0 };
  let light: Light = [...REST_LIGHT];
  const frameTimes: number[] = [];

  const fallback = (): void => {
    if (dead) return;
    stop();
    ready = false;
    scene = null;
    plate.classList.remove('live');
    plate.dataset.state = 'poster';
    opts.onFallback();
  };

  const draw = (): void => scene?.render(pose, light);

  const stop = (): void => {
    running = false;
    cancelAnimationFrame(raf);
  };

  const start = (): void => {
    if (running || !visible || !ready || document.hidden) return;
    running = true;
    lastFrame = 0;
    raf = requestAnimationFrame(tick);
  };

  /** Applies inertia, the return to rest, and the intro. Returns whether the pose is still changing. */
  const step = (now: number, dt: number): boolean => {
    if (!introDone) {
      // One slow swing out and back: it starts and ends on the rest pose, so the swap from the
      // poster to the canvas is invisible and nothing jumps.
      if (!introStart) introStart = now;
      const k = Math.min((now - introStart) / INTRO_MS, 1);
      pose.y = REST_POSE.y + INTRO_TURN * Math.sin(Math.PI * 2 * k) * (1 - k);
      pose.x = REST_POSE.x + INTRO_NOD * Math.sin(Math.PI * k);
      if (k >= 1) {
        introDone = true;
        pose.y = REST_POSE.y;
        pose.x = REST_POSE.x;
        idleSince = now;
      }
      return !introDone;
    }
    if (dragging) return true;
    pose.y += velocity.y * dt;
    pose.x = clamp(pose.x + velocity.x * dt, -MAX_NOD, MAX_NOD);
    velocity.y *= Math.pow(0.02, dt);
    velocity.x *= Math.pow(0.02, dt);
    if (Math.abs(velocity.y) + Math.abs(velocity.x) > 0.02) {
      idleSince = now;
      return true;
    }
    if (now - idleSince <= IDLE_BEFORE_RETURN_MS) return true;
    pose.y = nearestTurn(pose.y);
    if (Math.abs(pose.y - REST_POSE.y) > 0.002 || Math.abs(pose.x - REST_POSE.x) > 0.002) {
      const ease = 1 - Math.pow(0.001, dt);
      pose.y += (REST_POSE.y - pose.y) * ease;
      pose.x += (REST_POSE.x - pose.x) * ease;
      return true;
    }
    pose.y = REST_POSE.y;
    pose.x = REST_POSE.x;
    return false;
  };

  /** Drops the pixel ratio when the median of the last 30 frames is slower than 20 ms. */
  const adapt = (frame: number): void => {
    frameTimes.push(frame);
    if (frameTimes.length <= FRAME_WINDOW) return;
    frameTimes.shift();
    const median = [...frameTimes].sort((a, b) => a - b)[FRAME_WINDOW >> 1];
    if (median > SLOW_FRAME_MS && dpr > 1 && scene) {
      dpr = Math.max(1, dpr * 0.75);
      scene.setDpr(dpr);
      scene.resize(size, size);
      frameTimes.length = 0;
    }
  };

  function tick(now: number): void {
    if (!running || !scene) return;
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0.016;
    if (lastFrame) adapt(now - lastFrame);
    lastFrame = now;
    const moving = step(now, dt);
    draw();
    if (moving) raf = requestAnimationFrame(tick);
    else {
      running = false;
      frameTimes.length = 0;
    }
  }

  // Three short tasks (context, objects, first draw = shader link) instead of one long one.
  const init = async (): Promise<void> => {
    if (!canvas) return fallback();
    try {
      dpr = maxDpr();
      scene = createScene(canvas, { dpr });
      if (!scene) return fallback();
      await yieldTask();
      if (dead) return;
      scene.load();
      await yieldTask();
      if (dead || !scene) return;
      size = plate.clientWidth;
      scene.resize(size, size);
      scene.render(pose, light);
      ready = true;
      plate.classList.add('live');
      plate.dataset.state = 'live';
      if (visible) start();
    } catch {
      fallback();
    }
  };

  /** Wakes the loop after input: it runs until the pose settles, then stops again. */
  const wake = (): void => {
    if (!ready) return;
    idleSince = performance.now();
    if (visible) start();
  };

  if (canvas) {
    canvas.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      fallback();
    }, { signal });
    canvas.addEventListener('pointerdown', event => {
      if (!ready) return;
      dragging = true;
      introDone = true;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      velocity.y = velocity.x = 0;
      wake();
    }, { signal });
    canvas.addEventListener('pointermove', event => {
      if (!ready) return;
      const box = canvas.getBoundingClientRect();
      light = [
        ((event.clientX - box.left) / box.width) * 1.6 - 1.1,
        0.9 - ((event.clientY - box.top) / box.height) * 0.9,
        0.85,
      ];
      if (dragging) {
        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;
        lastX = event.clientX;
        lastY = event.clientY;
        pose.y += dx * 0.012;
        pose.x = clamp(pose.x + dy * 0.008, -MAX_NOD, MAX_NOD);
        velocity.y = dx * 0.012 * 60;
        velocity.x = dy * 0.008 * 60;
      }
      wake();
    }, { signal });
    const release = (): void => {
      dragging = false;
      wake();
    };
    canvas.addEventListener('pointerup', release, { signal });
    canvas.addEventListener('pointercancel', release, { signal });
    canvas.addEventListener('pointerleave', () => {
      if (dragging) return;
      light = [...REST_LIGHT];
      wake();
    }, { signal });
    const keys: Record<string, readonly [number, number] | undefined> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    canvas.addEventListener('keydown', event => {
      const push = keys[event.key];
      if (!push || !ready) return;
      event.preventDefault();
      introDone = true;
      velocity.y = push[0] * 2.2;
      velocity.x = push[1] * 1.4;
      wake();
    }, { signal });
  }

  // The loop runs only while the plate is on screen (plus 120 px of margin) and the tab is visible.
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) return stop();
    if (!ready) return;
    if (introDone) draw();
    else start();
  }, { rootMargin: '120px' });
  observer.observe(plate);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else wake();
  }, { signal });
  const resizer = new ResizeObserver(() => {
    if (!scene || !ready || plate.clientWidth === 0) return;
    size = plate.clientWidth;
    scene.resize(size, size);
    if (!running) draw();
  });
  resizer.observe(plate);

  void init();

  return {
    destroy() {
      dead = true;
      stop();
      abort.abort();
      observer.disconnect();
      resizer.disconnect();
      scene?.dispose();
      scene = null;
      plate.classList.remove('live');
    },
  };
}

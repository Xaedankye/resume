import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { buildFox, FOX_COLORS } from '../src/lib/hero/fox.ts';
import { heroTier, readHeroEnv } from '../src/lib/hero/gate.ts';

// Tests for story S2, the Fig. 1 plate (DESIGN-DIRECTION-v2 sections 3.1, 4 and 7.1).

const read = (path: string): string => readFileSync(path, 'utf8');
const strip = (source: string): string => source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

// --- geometry -------------------------------------------------------------------------

test('buildFox returns flat-shaded buffers whose counts agree with the face count', () => {
  const fox = buildFox();
  assert.ok(fox.triangles >= 40 && fox.triangles <= 200, `${fox.triangles} faces is outside the low-poly range`);
  for (const buffer of [fox.position, fox.normal, fox.color]) {
    assert.ok(buffer instanceof Float32Array);
    assert.equal(buffer.length, fox.triangles * 9);
    assert.ok(buffer.every(Number.isFinite));
  }
});

test('every face has a unit normal that agrees with its winding; front faces face the viewer and the back cap faces away', () => {
  const { position, normal, triangles } = buildFox();
  for (let t = 0; t < triangles; t++) {
    const o = t * 9;
    const [a, b, c] = [0, 3, 6].map(k => [position[o + k], position[o + k + 1], position[o + k + 2]]);
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const cross = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(...cross);
    assert.ok(length > 1e-6, `face ${t} is degenerate`);
    // flat shading: the same normal on all three corners, equal to the geometric normal
    for (const k of [0, 3, 6]) {
      const n = [normal[o + k], normal[o + k + 1], normal[o + k + 2]];
      assert.ok(Math.abs(Math.hypot(...n) - 1) < 1e-5, `face ${t} normal is not unit length`);
      const dot = n[0] * cross[0] + n[1] * cross[1] + n[2] * cross[2];
      assert.ok(dot / length > 0.999, `face ${t} normal disagrees with its winding`);
    }
    // the back cap (every corner on the back plane) faces away from the viewer; the rest of the
    // back wall faces sideways or toward the viewer, never into the head
    if ([a, b, c].every(corner => corner[2] < -0.2)) assert.ok(normal[o + 2] < -0.99, `back face ${t} points forward`);
    if (t < 44) assert.ok(normal[o + 2] > 0.2, `front face ${t} does not face the viewer`);
  }
});

test('the fox is left-right symmetric, so the poster and a mirrored turn read the same', () => {
  const { position, triangles } = buildFox();
  const key = (x: number, y: number, z: number): string => [x, y, z].map(n => (Math.round(n * 1e4) / 1e4 || 0).toFixed(4)).join(',');
  const corners = new Set<string>();
  for (let i = 0; i < triangles * 3; i++) corners.add(key(position[i * 3], position[i * 3 + 1], position[i * 3 + 2]));
  for (const corner of corners) {
    const [x, y, z] = corner.split(',').map(Number);
    assert.ok(corners.has(key(-x, y, z)), `no mirror for ${corner}`);
  }
});

test('the fox uses only its four paper colours, and ink stays a small share of the faces', () => {
  const { color, triangles } = buildFox();
  const palette = Object.values(FOX_COLORS).map(c => c.join(','));
  let ink = 0;
  for (let t = 0; t < triangles; t++) {
    const face = [color[t * 9], color[t * 9 + 1], color[t * 9 + 2]].map(n => Number(n.toFixed(2))).join(',');
    assert.ok(palette.includes(face), `face ${t} has an off-palette colour ${face}`);
    if (face === FOX_COLORS.ink.join(',')) ink++;
  }
  assert.ok(ink / triangles < 0.25, `${ink} of ${triangles} faces are ink`);
});

// --- gate -----------------------------------------------------------------------------

test('the gate never creates a WebGL context, so the poster tier costs no context and no script', () => {
  const gate = strip(read('src/lib/hero/gate.ts'));
  assert.doesNotMatch(gate, /getContext/);
  assert.match(gate, /typeof WebGL2RenderingContext/);
  const plate = strip(read('src/components/flair/HeroPlate.tsx'));
  assert.doesNotMatch(plate, /getContext|new Renderer|from 'ogl/);
  // the controller (and with it OGL) is reached only through a dynamic import behind the tier check
  assert.doesNotMatch(plate, /^import (?!type).*controller/m);
  assert.match(plate, /heroTier\(readHeroEnv\(\)\)\s*!==\s*'full'[\s\S]*?import\('@\/lib\/hero\/controller'\)/);
});

test('the first context starts 1 s or more after load, in idle time, and never while the visitor is acting', () => {
  // QA fix round 1, F3: the first-context long task (160-220 ms) landed 73-118 ms after navigation
  // and delayed early clicks by up to 214 ms.
  const plate = strip(read('src/components/flair/HeroPlate.tsx'));
  assert.ok(Number(plate.match(/START_DELAY_MS = (\d+)/)?.[1]) >= 1000, 'wait at least 1 s after load');
  assert.ok(Number(plate.match(/QUIET_MS = (\d+)/)?.[1]) >= 300, 'a quiet window before the context');
  assert.match(plate, /onLoad = \(\): void => \{\s*timer = window\.setTimeout\(schedule, START_DELAY_MS\)/);
  assert.match(plate, /requestIdleCallback\(attempt, \{ timeout: IDLE_TIMEOUT_MS \}\)/);
  for (const type of ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'touchmove', 'scroll']) {
    assert.match(plate, new RegExp(`'${type}'`), `${type} counts as input`);
  }
  assert.match(plate, /addEventListener\(type, noteInput, \{ passive: true, capture: true \}\)/);
  assert.match(plate, /removeEventListener\(type, noteInput, \{ capture: true \}\)/);
  // attempt() re-checks the quiet window before boot(); boot() is reached from nowhere else
  assert.match(plate, /QUIET_MS - \(performance\.now\(\) - lastInput\);\s*if \(wait > 0\) \{[\s\S]*?return;\s*\}\s*boot\(\);/);
  assert.equal((plate.match(/\bboot\(\)/g) ?? []).length, 1, 'boot() has one call site');
});

test('readHeroEnv reads the browser without touching a canvas', () => {
  const calls: string[] = [];
  const g = globalThis as Record<string, unknown>;
  const saved = { matchMedia: g.matchMedia, navigator: Object.getOwnPropertyDescriptor(g, 'navigator'), gl: g.WebGL2RenderingContext };
  g.matchMedia = (query: string) => { calls.push(query); return { matches: true }; };
  Object.defineProperty(g, 'navigator', { value: { connection: { saveData: true }, deviceMemory: 1 }, configurable: true });
  g.WebGL2RenderingContext = class {};
  try {
    const env = readHeroEnv();
    assert.deepEqual(env, { reducedMotion: true, saveData: true, deviceMemory: 1, webgl2: true });
    assert.deepEqual(calls, ['(prefers-reduced-motion: reduce)']);
    assert.equal(heroTier(env), 'poster');
    delete g.WebGL2RenderingContext;
    assert.equal(readHeroEnv().webgl2, false);
  } finally {
    g.matchMedia = saved.matchMedia;
    if (saved.navigator) Object.defineProperty(g, 'navigator', saved.navigator);
    else delete g.navigator;
    if (saved.gl) g.WebGL2RenderingContext = saved.gl;
  }
});

// --- controller contract (static: no GPU in the test runner; the browser run measures it) --

test('the render loop is on demand: one requestAnimationFrame site pair, stopped when hidden, offscreen or at rest', () => {
  const source = strip(read('src/lib/hero/controller.ts'));
  assert.equal((source.match(/requestAnimationFrame\(/g) ?? []).length, 2, 'start() and tick() are the only callers');
  assert.match(source, /cancelAnimationFrame/);
  assert.match(source, /new IntersectionObserver/);
  assert.match(source, /document\.hidden/);
  assert.match(source, /visibilitychange/);
  assert.match(source, /if \(moving\) raf = requestAnimationFrame\(tick\);\s*else \{\s*running = false;/);
});

test('the controller handles a lost context, caps DPR, drags with capture and turns with arrow keys', () => {
  const source = strip(read('src/lib/hero/controller.ts'));
  assert.match(source, /'webglcontextlost'[\s\S]{0,120}preventDefault\(\)[\s\S]{0,60}fallback\(\)/);
  assert.match(source, /Math\.min\(window\.devicePixelRatio \|\| 1, window\.innerWidth > 2560 \? 1\.25 : 1\.5\)/);
  assert.match(source, /setPointerCapture/);
  for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']) assert.match(source, new RegExp(key));
  assert.match(source, /median > SLOW_FRAME_MS/);
  assert.match(source, /destroy\(\)/);
});

test('the scene returns null without throwing or logging when WebGL2 is missing, and is one draw call', () => {
  const source = strip(read('src/lib/hero/scene.ts'));
  assert.match(source, /if \(!canvas\.getContext\('webgl2', attributes\(opts\.preserve === true\)\)\) return null;/);
  assert.equal((source.match(/new Mesh\(/g) ?? []).length, 1);
  assert.equal((source.match(/new Program\(/g) ?? []).length, 1);
  assert.equal((source.match(/new Renderer\(/g) ?? []).length, 1);
  assert.doesNotMatch(source, /from 'ogl'/, 'import OGL per module');
  assert.match(source, /from 'ogl\/src\/core\/Renderer\.js'/);
});

// --- markup and styles ----------------------------------------------------------------

test('HeroPlate renders the poster and canvas markup contract', () => {
  const source = read('src/components/flair/HeroPlate.tsx');
  assert.match(source, /<img src="\/hero\/fox-rest\.webp" width=\{260\} height=\{260\} alt=""/);
  assert.match(source, /<canvas[\s\S]*?tabIndex=\{0\}[\s\S]*?role="img"[\s\S]*?aria-label="[^"]+"/);
  assert.match(source, /Fig\. 1/);
  assert.match(source, /\$\{faces\} faces/);
  assert.match(source, /<span>Folded fox<\/span>/);
  assert.doesNotMatch(strip(source), /useState/, 'plate state lives in the DOM, so hydration has nothing to mismatch');
});

test('Home puts the plate between the lede and Writing and drops the duplicated sentence', () => {
  const page = read('src/app/page.tsx');
  assert.ok(page.indexOf('className="lede"') < page.indexOf('<HeroPlate'));
  assert.ok(page.indexOf('<HeroPlate') < page.indexOf('<h2 className="margin">Writing</h2>'));
  assert.match(page, /<HeroPlate faces=\{buildFox\(\)\.triangles\} \/>/);
  assert.doesNotMatch(page, /Before FoxLayne, I led engineering teams in logistics/);
  assert.match(page, /I’m the founder of <a href=\{FOXLAYNE_URL\}>FoxLayne ↗<\/a>\.\s+My <Link/);
  assert.match(page, /I led engineering teams through an event-driven order-management rebuild/);
});

test('hero.css has no motion, effects or hard-coded colour; the canvas stays hidden until it is live', () => {
  const css = strip(read('src/styles/hero.css'));
  assert.doesNotMatch(css, /transition|animation|@keyframes|box-shadow|filter|gradient|border-radius|#[0-9a-f]{3,8}\b/i);
  assert.match(css, /\.plate canvas \{[^}]*visibility:hidden/);
  assert.match(css, /\.plate \.art\.live canvas \{ visibility:visible; \}/);
  assert.match(css, /touch-action:pan-y/);
  assert.match(css, /\.plate\.row \{ align-items:start; \}/, 'the caption sits at the top edge of the art, not on the baseline');
  assert.match(css, /@media print \{[^}]*\.plate canvas[^}]*display:none/);
});

// --- poster and bake ------------------------------------------------------------------

test('the poster is a small transparent WebP with the plate dimensions at 2x', () => {
  const bytes = readFileSync('public/hero/fox-rest.webp');
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  assert.equal(bytes.toString('ascii', 12, 16), 'VP8X', 'an alpha channel needs the extended header');
  assert.ok(bytes[20] & 0x10, 'alpha flag is set');
  const width = 1 + bytes.readUIntLE(24, 3);
  const height = 1 + bytes.readUIntLE(27, 3);
  assert.deepEqual([width, height], [560, 560]);
  assert.ok(bytes.length <= 12 * 1024, `${bytes.length} bytes exceeds the 12 KB poster budget`);
});

test('bake-hero reproduces the poster from the real scene module', () => {
  assert.ok(existsSync('scripts/bake-hero.mjs'));
  const script = read('scripts/bake-hero.mjs');
  assert.match(script, /\/src\/lib\/hero\/scene\.ts/);
  assert.match(script, /REST_POSE, REST_LIGHT/);
  assert.match(script, /public\/hero\/fox-rest\.webp/);
  assert.match(script, /'--px', '560'|option\('px', '560'\)/);
  assert.match(script, /drew nothing/, 'a blank bake must fail instead of shipping');
});

// --- export checks (run after `npm run build`) ----------------------------------------

const skip = !existsSync('out');

test('the hero controller and OGL are in a lazy chunk that Home never references with <script src>', { skip }, () => {
  const home = read('out/index.html');
  const referenced = [...home.matchAll(/<script[^>]+src="([^"]+)"/g)].map(match => match[1].split('?')[0]);
  const chunks = readdirSync('out/_next/static/chunks').filter(name => name.endsWith('.js'));
  const hero = chunks.filter(name => /webglcontextlost/.test(read(join('out/_next/static/chunks', name))));
  assert.equal(hero.length, 1, `expected one hero chunk, found ${hero.join(', ') || 'none'}`);
  assert.match(read(join('out/_next/static/chunks', hero[0])), /webgl2/);
  assert.ok(!referenced.some(src => src.endsWith('/' + hero[0])), 'the hero chunk is in Home\'s initial <script src>');
  assert.ok(!home.includes(hero[0]), 'Home does not name the hero chunk in its HTML at all');
});

test('the exported Home plate carries the poster, the caption and one focusable canvas', { skip }, () => {
  const home = read('out/index.html');
  assert.match(home, /<img[^>]+src="\/hero\/fox-rest\.webp"[^>]+width="260"[^>]+height="260"/);
  const faces = Number(home.match(/<span>Folded fox<\/span><span>(\d+) faces<\/span>/)?.[1] ?? NaN);
  assert.equal(faces, buildFox().triangles);
  assert.equal((home.match(/<canvas\b[^>]*tabindex="0"/g) ?? []).length, 1);
  assert.ok(statSync('out/hero/fox-rest.webp').size > 0);
});

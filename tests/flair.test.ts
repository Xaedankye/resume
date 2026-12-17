import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { heroTier, readHeroEnv, type HeroEnv } from '../src/lib/hero/gate.ts';
import { buildFox } from '../src/lib/hero/fox.ts';
import { createScene } from '../src/lib/hero/scene.ts';
import { startHero } from '../src/lib/hero/controller.ts';

// Contract tests for the v2 flair seams (DESIGN-DIRECTION-v2 sections 3, 4, 5, 7.1).
// They pin file and signature shapes so the three story cards can work on disjoint files.

const read = (path: string): string => readFileSync(path, 'utf8');

// --- heroTier truth table (spec 4.6) -------------------------------------------------

const base: HeroEnv = { reducedMotion: false, saveData: false, deviceMemory: undefined, webgl2: true };

test('heroTier is full when nothing asks for less', () => {
  assert.equal(heroTier(base), 'full');
  assert.equal(heroTier({ ...base, deviceMemory: 2 }), 'full');
  assert.equal(heroTier({ ...base, deviceMemory: 8 }), 'full');
});

test('heroTier drops to poster for each downgrade signal on its own', () => {
  assert.equal(heroTier({ ...base, reducedMotion: true }), 'poster');
  assert.equal(heroTier({ ...base, saveData: true }), 'poster');
  assert.equal(heroTier({ ...base, deviceMemory: 1 }), 'poster');
  assert.equal(heroTier({ ...base, deviceMemory: 0.5 }), 'poster');
  assert.equal(heroTier({ ...base, webgl2: false }), 'poster');
});

test('heroTier stays poster when several signals combine', () => {
  assert.equal(heroTier({ reducedMotion: true, saveData: true, deviceMemory: 1, webgl2: false }), 'poster');
});

// --- module contracts the stories build on -------------------------------------------

test('hero modules export the agreed function shapes', () => {
  assert.equal(typeof buildFox, 'function');
  assert.equal(buildFox.length, 0);
  assert.equal(typeof createScene, 'function');
  assert.equal(createScene.length, 2);
  assert.equal(typeof startHero, 'function');
  assert.equal(startHero.length, 2);
  assert.equal(typeof readHeroEnv, 'function');
  assert.equal(readHeroEnv.length, 0);
});

test('flair components export their named component', () => {
  for (const name of ['HeroPlate', 'YearRail', 'Wordmark', 'MicroLabel']) {
    const source = read(`src/components/flair/${name}.tsx`);
    assert.match(source, new RegExp(`export function ${name}\\b`), name);
  }
});

test('HeroPlate is the only flair component that may be a client component', () => {
  for (const name of ['YearRail', 'Wordmark', 'MicroLabel']) {
    assert.doesNotMatch(read(`src/components/flair/${name}.tsx`), /['"]use client['"]/, name);
  }
});

// --- skeleton wiring ----------------------------------------------------------------

test('globals.css imports the four story stylesheets and defines --font-label', () => {
  const css = read('src/app/globals.css');
  for (const name of ['labels', 'hero', 'timeline', 'wordmark']) {
    assert.ok(existsSync(`src/styles/${name}.css`), name);
    assert.match(css, new RegExp(`@import\\s+["']\\.\\./styles/${name}\\.css["'];`), name);
  }
  assert.match(css, /--font-label:\s*var\(--font-geist-mono\)/);
  assert.match(css, /--font-label:[^;]*var\(--font-code\)/);
});

test('Geist Mono loads through next/font/local with the OFL text beside it', () => {
  const layout = read('src/app/layout.tsx');
  assert.match(layout, /GeistMono-400-latin\.woff2/);
  assert.match(layout, /variable:\s*'--font-geist-mono'/);
  assert.match(layout, /preload:\s*false/);
  assert.match(layout, /geistMono\.variable/);
  assert.ok(existsSync('public/fonts/GeistMono-400-latin.woff2'));
  const licence = read('public/fonts/geist-mono-OFL.txt');
  assert.match(licence, /SIL OPEN FONT LICENSE Version 1\.1/);
  assert.match(licence, /Geist Project Authors/);
});

test('ogl is pinned exactly and the unused Cloudflare adapter is gone', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.dependencies.ogl, '1.0.11');
  const all = { ...pkg.dependencies, ...pkg.devDependencies };
  assert.equal(all['@cloudflare/next-on-pages'], undefined);
});

test('create-next-app leftovers and the unused photo are deleted', () => {
  for (const file of ['file.svg', 'globe.svg', 'next.svg', 'vercel.svg', 'window.svg', 'developer-photo.png']) {
    assert.equal(existsSync(`public/${file}`), false, file);
  }
  assert.doesNotMatch(read('README.md'), /persona|Framer Motion|Dual/i);
});

// --- export checks (run after `npm run build`) --------------------------------------

const skip = !existsSync('out');
const scriptSrcs = (html: string): string[] =>
  [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(match => match[1]);

test('the hero never ships in the Home initial scripts and the budget holds', { skip }, () => {
  const scripts = scriptSrcs(read('out/index.html'));
  assert.ok(scripts.length > 0);
  let gz = 0;
  for (const src of scripts) {
    const body = readFileSync(join('out', src.split('?')[0]));
    gz += gzipSync(body).length;
    // OGL feature-detects with this literal; it must stay in the lazy chunk (spec section 5).
    assert.doesNotMatch(body.toString('utf8'), /getContext\(["']webgl2["']/, src);
  }
  assert.ok(gz <= 200 * 1024, `initial JS ${gz} bytes gz exceeds 200 KB`);
});

test('canvas budget: Home exactly 1, every other page 0', { skip }, () => {
  const pages = ['index.html', 'blog/index.html', 'resume/index.html', 'contact/index.html', '404.html'];
  for (const dir of readdirSync('content/blog').filter(name => name.endsWith('.md'))) {
    pages.push(`blog/${dir.slice(0, -3)}/index.html`);
  }
  for (const page of pages) {
    const count = (read(join('out', page)).match(/<canvas\b/g) ?? []).length;
    assert.equal(count, page === 'index.html' ? 1 : 0, `${page} has ${count} canvases`);
  }
});

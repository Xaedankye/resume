import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync('src/app/globals.css', 'utf8');
const forbidden = [
  'build-card', 'build-grid', 'post-card', 'post-grid', 'cta-band', 'post-cta',
  'tag-pill', 'chip-row', 'hero-watermark', 'hero-grain', 'kicker', 'eyebrow',
  'section-lede', 'btn-primary', 'btn-ghost', 'hamburger', 'mobile-menu',
  'backdrop-filter', 'box-shadow', 'linear-gradient', 'lucide-react', 'framer-motion',
];

test('source uses the ledger and limits radii to 2px', () => {
  for (const file of readdirSync('src', { recursive: true, withFileTypes: true })) {
    if (!file.isFile()) continue;
    const path = join(file.parentPath, file.name);
    const source = readFileSync(path, 'utf8');
    assert.doesNotMatch(source, new RegExp(forbidden.join('|'), 'i'), path);
    for (const [, value] of source.matchAll(/(?:border-radius|--radius)\s*:\s*([^;}]+)/gi)) {
      for (const token of value.trim().split(/\s+/)) {
        assert.ok(token === 'var(--radius)' || token === '0' ||
          (token.endsWith('px') && Number(token.slice(0, -2)) <= 2), path + ' ' + token);
      }
    }
  }
});

test('paper is the default and OS dark mode overrides the palette', () => {
  const light = css.match(/^:root\s*\{([^}]+)\}/m)?.[1];
  const dark = css.match(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{([^}]+)\}/)?.[1];
  assert.ok(light && dark);
  const names = ['bg', 'surface-1', 'surface-2', 'surface-3', 'surface-4', 'text', 'text-2',
    'text-3', 'brand', 'brand-text', 'on-brand', 'fox-ink'];
  const paper = ['F5F1E8','F5F1E8','FFFDF8','ECE6D8','ECE6D8','17211C','46524C','5F6963','A3401A','A3401A','F5F1E8','23493A'];
  const night = ['090E0C','0E1512','131C18','18231F','1F2C27','EAF2ED','A9B8B0','7F8F87','6BBF8A','8FD3A8','06170E','23493A'];
  names.forEach((name, i) => {
    assert.match(light, new RegExp(`--${name}:\\s*#${paper[i]};`));
    assert.match(dark, new RegExp(`--${name}:\\s*#${night[i]};`));
  });
  assert.match(light, /--border:\s*#D8D0BE;/);
  assert.match(dark, /--ember-400:\s*#F2A65A;/);
});

test('all page sources exist', () => {
  for (const route of ['page', 'blog/page', 'blog/[slug]/page', 'resume/page', 'contact/page', 'not-found']) {
    assert.ok(existsSync(`src/app/${route}.tsx`), route);
  }
});

const skip = !existsSync('out');
test('static export includes every route and publishing file', { skip }, () => {
  const posts = readdirSync('content/blog').filter(name => name.endsWith('.md'));
  for (const file of ['index.html', 'blog/index.html', 'resume/index.html', 'contact/index.html',
    '404.html', 'rss.xml', '_redirects', ...posts.map(name => `blog/${name.slice(0, -3)}/index.html`)]) {
    assert.ok(existsSync(join('out', file)), file);
  }
});

test('exported HTML has no placeholders or broken internal paths', { skip }, () => {
  for (const file of readdirSync('out', { recursive: true, encoding: 'utf8' })) {
    if (!file.endsWith('.html')) continue;
    const html = readFileSync(join('out', file), 'utf8');
    assert.doesNotMatch(html, /\[TODO/i, file);
    for (const [, path] of html.matchAll(/<a\b[^>]* href="(\/[^"?#]*)/g)) {
      assert.ok(existsSync(join('out', path, path.endsWith('/') ? 'index.html' : '')), file + ' → ' + path);
    }
  }
});

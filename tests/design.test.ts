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

test('dark is the default and an OS that says light gets paper', () => {
  const dark = css.match(/^:root\s*\{([^}]+)\}/m)?.[1];
  const light = css.match(/@media\s*\(prefers-color-scheme:\s*light\)\s*\{\s*:root\s*\{([^}]+)\}/)?.[1];
  assert.ok(dark && light);
  assert.doesNotMatch(css, /prefers-color-scheme:\s*dark/);
  assert.match(dark, /color-scheme:\s*dark;/);
  assert.match(light, /color-scheme:\s*light;/);
  const names = ['bg', 'surface-1', 'surface-2', 'surface-3', 'surface-4', 'text', 'text-2',
    'text-3', 'brand', 'brand-text', 'on-brand', 'fox-ink'];
  const paper = ['F5F1E8','F5F1E8','FFFDF8','ECE6D8','ECE6D8','17211C','46524C','5F6963','A3401A','A3401A','F5F1E8','23493A'];
  const night = ['090E0C','0E1512','131C18','18231F','1F2C27','EAF2ED','A9B8B0','7F8F87','6BBF8A','8FD3A8','06170E','23493A'];
  names.forEach((name, i) => {
    assert.match(dark, new RegExp(`--${name}:\\s*#${night[i]};`));
    // fox-ink is the same in both themes, so the paper block only restates the tokens that change.
    if (name !== 'fox-ink') assert.match(light, new RegExp(`--${name}:\\s*#${paper[i]};`));
  });
  assert.match(light, /--border:\s*#D8D0BE;/);
  assert.match(dark, /--ember-400:\s*#F2A65A;/);
  const layout = readFileSync('src/app/layout.tsx', 'utf8');
  assert.match(layout, /colorScheme:\s*'dark light'/);
});

test('print keeps the paper hairlines whatever the screen theme is', () => {
  const print = css.slice(css.indexOf('@media print'));
  assert.match(print, /--border:\s*#D8D0BE/);
  assert.match(print, /--bg:\s*white/);
  assert.match(print, /\.masthead[^{]*\{\s*display:\s*none/);
});

test('labels use the mono token voice: 11px, .1em, uppercase, --text-3, no hard-coded colour', () => {
  const labels = readFileSync('src/styles/labels.css', 'utf8');
  const rule = labels.match(/^\.label\s*\{([^}]+)\}/m)?.[1];
  assert.ok(rule);
  assert.match(rule, /font:\s*400 11px\/1\.6 var\(--font-label\)/);
  assert.match(rule, /letter-spacing:\s*\.1em/);
  assert.match(rule, /text-transform:\s*uppercase/);
  assert.match(rule, /color:\s*var\(--text-3\)/);
  assert.doesNotMatch(labels, /#[0-9a-f]{3,8}\b|rgba?\(/i);
  assert.doesNotMatch(labels, /animation|@keyframes|(?<![-\w])transform\s*:/i);
});

test('MicroLabel renders the label class, is a server component and can be marked decorative', () => {
  const source = readFileSync('src/components/flair/MicroLabel.tsx', 'utf8');
  assert.match(source, /export function MicroLabel/);
  assert.match(source, /'label \$\{className\}'|`label \$\{className\}`/);
  assert.match(source, /aria-hidden=\{decorative \? true : undefined\}/);
  assert.doesNotMatch(source, /use client/);
});

test('mono labels carry the blog year, post count, dates, reading time, post nav and the email label', () => {
  const blog = readFileSync('src/app/blog/page.tsx', 'utf8');
  assert.match(blog, /<MicroLabel as="h2">\{year\}<\/MicroLabel>/);
  assert.match(blog, /<MicroLabel as="p" className="count">\{posts\.length\} \{posts\.length === 1 \? 'post' : 'posts'\}/);
  assert.match(readFileSync('src/components/blog/LedgerEntry.tsx', 'utf8'), /<time className="label"/);
  const post = readFileSync('src/components/blog/BlogPostView.tsx', 'utf8');
  assert.match(post, /<MicroLabel as="p">\s*<time dateTime=\{post\.publishedAt\}>[^<]*<\/time> · \{post\.readingTime\} min read\s*<\/MicroLabel>/);
  assert.match(readFileSync('src/app/contact/page.tsx', 'utf8'), /<MicroLabel as="dt">Email<\/MicroLabel>/);
});

test('post nav puts the direction label and the title on separate lines with no separator', () => {
  const post = readFileSync('src/components/blog/BlogPostView.tsx', 'utf8');
  assert.match(post, /<MicroLabel>← Older<\/MicroLabel>\s*<span className="nav-title">\{prev\.title\}<\/span>/);
  assert.match(post, /<MicroLabel>Newer →<\/MicroLabel>\s*<span className="nav-title">\{next\.title\}<\/span>/);
  assert.doesNotMatch(post, /Older ·|Newer → ·/);
  const labels = readFileSync('src/styles/labels.css', 'utf8');
  assert.match(labels, /\.post-nav \.nav-title\s*\{[^}]*display:\s*block/);
});

test('the section counter beside article h2s cannot wrap at 900px and up', () => {
  const rule = css.match(/\.article-body h2::before\s*\{([^}]+)\}/)?.[1];
  assert.ok(rule);
  assert.match(rule, /white-space:\s*nowrap/);
});

test('the footer stays at the viewport bottom and the frame keeps its full width', () => {
  const body = css.match(/^body\s*\{([^}]+)\}/m)?.[1];
  assert.ok(body);
  assert.match(body, /min-height:\s*100dvh/);
  assert.match(body, /display:\s*flex;\s*flex-direction:\s*column/);
  assert.match(css, /body > footer\s*\{\s*margin-top:\s*auto/);
  const frame = css.match(/^\.frame\s*\{([^}]+)\}/m)?.[1];
  assert.ok(frame);
  assert.match(frame, /box-sizing:\s*border-box/);
  assert.match(frame, /width:\s*100%/);
});

test('the print link is a component, not a global inline script', () => {
  const layout = readFileSync('src/app/layout.tsx', 'utf8');
  assert.doesNotMatch(layout, /window\.print|addEventListener/);
  assert.equal((layout.match(/dangerouslySetInnerHTML/g) ?? []).length, 1, 'only the JSON-LD script remains');
  const link = readFileSync('src/components/layout/PrintLink.tsx', 'utf8');
  assert.match(link, /^'use client';/);
  assert.match(link, /id="print"/);
  assert.match(link, /window\.print\(\)/);
  assert.match(readFileSync('src/app/resume/page.tsx', 'utf8'), /<PrintLink \/>/);
});

test('the site description has no em dash and no aphorism', () => {
  const site = readFileSync('src/lib/site.ts', 'utf8');
  const description = site.match(/SITE_DESCRIPTION =\s*'([^']+)'/)?.[1];
  assert.ok(description);
  assert.doesNotMatch(description, /—|–|hype|effort/i);
});

test('the header fox is large, hangs from 900px, reserves its space and prints hidden', () => {
  assert.match(css, /\.wordmark svg\s*\{[^}]*width:\s*37px;\s*height:\s*46px/);
  const wide = css.match(/@media \(min-width:900px\)\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(wide);
  assert.match(wide, /\.masthead \.wordmark\s*\{[^}]*position:\s*relative;[^}]*padding-inline-start:\s*66px/);
  assert.match(wide, /\.masthead \.wordmark svg\s*\{[^}]*position:\s*absolute;[^}]*width:\s*55px;\s*height:\s*68px/);
  // The footer mark keeps its own small size: the two no longer share one rule.
  assert.match(css, /^\.tailpiece\s*\{[^}]*width:\s*18px/m);
  assert.doesNotMatch(css, /\.wordmark svg,\s*\.tailpiece/);
  assert.match(css, /@media print\s*\{[^@]*\.masthead[^{]*\{\s*display:\s*none/);
  // One link home with a text name; the mark is decorative.
  const header = readFileSync('src/components/layout/Header.tsx', 'utf8');
  assert.match(header, /<Link[^>]*href="\/"[^>]*className="wordmark"><FoxMark \/>Logan Stewart<\/Link>/);
  assert.match(readFileSync('src/components/brand/Fox.tsx', 'utf8'), /<svg className=\{className\}[^>]*aria-hidden="true"/);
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

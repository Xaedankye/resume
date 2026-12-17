import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { NOT_FOUND_FONT_PRELOADS } from '../src/lib/not-found-fonts.ts';

// 404 CLS (QA fix round 1, finding F1). Two causes, both on the 404 only:
//  1. The footer is bottom-pinned on short pages, so when the web fonts swap in and a footer
//     paragraph re-wraps, the whole footer moves up: Lighthouse mobile CLS 0.12 (0.133 at 390px).
//     The footer must have the same shape in the fallback face as in Inter at every phone width.
//  2. The exported 404.html carries no font preload, so the swap lands after first paint.

const read = (path: string): string => readFileSync(path, 'utf8');
const css = read('src/app/globals.css');

test('phone widths fix the footer to four lines, so a font swap cannot re-wrap it', () => {
  const footer = read('src/components/layout/Footer.tsx');
  assert.equal((footer.match(/className="foot-line"/g) ?? []).length, 4, 'two lines per paragraph');
  assert.match(footer, /className="foot-sep"/);
  const phone = css.match(/@media \(max-width:\s*(\d+)px\)\s*\{([^}]*foot-line[^}]*\}[^}]*)\}/);
  assert.ok(phone, 'a phone-width block styles .foot-line');
  assert.ok(Number(phone[1]) >= 439, 'the block covers every width where the two faces wrapped differently (388 to 412px)');
  assert.match(phone[2], /\.foot-line\s*\{\s*display:\s*block/);
  assert.match(phone[2], /\.foot-sep\s*\{\s*display:\s*none/);
});

test('the crop wordmark box keeps the crossbar and counter of each 4', () => {
  const rule = read('src/styles/wordmark.css').match(/\.crop-mark\s*\{([^}]+)\}/)?.[1] ?? '';
  const height = Number(rule.match(/height:\s*(\.\d+)em/)?.[1]);
  // Fraunces 600 at line-height .8: the crossbar ends at .60em of the box, the baseline at .76em.
  assert.ok(height >= 0.62, `${height}em cuts the crossbar (ends at .60em)`);
  assert.ok(height < 0.76, `${height}em shows the whole numeral, so it is no longer a crop`);
});

test('the 404 preloads the same font files as the other pages, and nothing else', () => {
  assert.equal(NOT_FOUND_FONT_PRELOADS.length, 2);
  assert.match(read('src/app/not-found.tsx'), /preload\(href, \{ as: 'font', type: 'font\/woff2', crossOrigin: 'anonymous' \}\)/);
  if (!existsSync('out/404.html')) return;
  const links = (html: string): string[] =>
    [...html.matchAll(/<link[^>]*rel="preload"[^>]*as="font"[^>]*>/g)].map(match => match[0].match(/href="([^"]+)"/)![1]);
  const home = links(read('out/index.html'));
  const notFound = links(read('out/404.html'));
  assert.ok(home.length >= 2, 'the home page preloads its fonts');
  for (const href of NOT_FOUND_FONT_PRELOADS) {
    assert.ok(home.includes(href), `${href} is not a font file the build emits: update src/lib/not-found-fonts.ts (home preloads ${home.join(', ')})`);
  }
  assert.deepEqual([...notFound].sort(), [...NOT_FOUND_FONT_PRELOADS].sort(), 'out/404.html has exactly those preloads');
  for (const href of notFound) assert.ok(existsSync('out' + href), `${href} exists in out/`);
});

test('the footer has the same shape in the fallback face and in Inter at 320 to 439px', {
  skip: !process.env.CHROMIUM || !existsSync('out'),
}, async () => {
  const pages = ['/404.html', '/contact/'];
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url!, 'http://localhost');
    if (pathname === '/check') {
      response.setHeader('Content-Type', 'text/html');
      response.end(`<!doctype html><body><script>
        (async () => {
          const rows = [];
          for (const path of ${JSON.stringify(pages)}) {
            const frame = document.createElement('iframe');
            const ready = new Promise(resolve => frame.onload = resolve);
            frame.height = 900;
            frame.width = 390;
            frame.src = path;
            document.body.append(frame);
            await ready;
            const doc = frame.contentDocument;
            await doc.fonts.ready;
            const faces = [...doc.fonts];
            const inter = faces.find(f => /^"?inter"?$/i.test(f.family) && f.status === 'loaded');
            const fallback = faces.find(f => /^"?inter fallback"?$/i.test(f.family));
            if (!inter || !fallback) { rows.push({ path, error: 'inter loaded=' + !!inter + ' fallback=' + !!fallback }); frame.remove(); continue; }
            const style = doc.createElement('style');
            doc.head.append(style);
            const shape = () => {
              const footer = doc.querySelector('body > footer');
              const box = footer.getBoundingClientRect();
              return [Math.round(box.top + doc.defaultView.scrollY), Math.round(box.height),
                ...[...footer.querySelectorAll('.foot-line')].map(line => Math.round(line.getBoundingClientRect().top - box.top))];
            };
            for (let width = 320; width <= 439; width += 4) {
              frame.width = width;
              style.textContent = '';
              const loaded = shape();
              style.textContent = 'footer, footer * { font-family: "' + fallback.family.replace(/"/g, '') + '" !important; }';
              const swapped = shape();
              rows.push({ path, width, loaded, swapped });
            }
            frame.remove();
          }
          document.body.textContent = JSON.stringify(rows);
        })();
      </script>`);
      return;
    }
    const file = resolve('out', '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(resolve('out') + '/') || !existsSync(file)) {
      response.writeHead(404).end();
      return;
    }
    const types: Record<string, string> = { css: 'text/css', html: 'text/html', js: 'text/javascript', woff2: 'font/woff2' };
    response.setHeader('Content-Type', types[file.split('.').pop()!] ?? 'application/octet-stream');
    response.end(readFileSync(file));
  });
  try {
    await new Promise<void>((done, reject) => server.on('error', reject).listen(0, '127.0.0.1', done));
    const address = server.address();
    assert.ok(address && typeof address !== 'string');
    const { stdout } = await promisify(execFile)(process.env.CHROMIUM!, [
      '--headless', '--disable-background-networking', '--disable-dev-shm-usage',
      '--user-data-dir=' + resolve('.next/browser-footer'), '--virtual-time-budget=20000',
      '--dump-dom', 'http://127.0.0.1:' + address.port + '/check',
    ], { timeout: 45000 });
    const rows = JSON.parse(stdout.match(/<body>([\s\S]*?)<\/body>/)![1].replace(/&quot;/g, '"')) as Array<{
      path: string; width?: number; loaded?: number[]; swapped?: number[]; error?: string;
    }>;
    assert.ok(rows.length >= pages.length * 30, 'every width measured');
    const errors = rows.filter(row => row.error).map(row => `${row.path}: ${row.error}`);
    assert.deepEqual(errors, [], 'both faces were available to compare');
    const moved = rows
      .filter(row => JSON.stringify(row.loaded) !== JSON.stringify(row.swapped))
      .map(row => `${row.path} at ${row.width}px: loaded ${row.loaded} vs fallback ${row.swapped}`);
    assert.deepEqual(moved, [], 'footer top, height and line offsets match before and after the font swap');
  } finally {
    server.close();
  }
});

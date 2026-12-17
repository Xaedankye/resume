import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { promisify } from 'node:util';

// Opt in on hosts with Chromium and loopback sockets available.
test('export fits phone, tablet and desktop viewports', {
  skip: !process.env.CHROMIUM || !existsSync('out'),
}, async () => {
  const pages = ['/', '/blog/', '/contact/', '/resume/', '/404.html',
    ...readdirSync('content/blog').filter(f => f.endsWith('.md')).map(f => '/blog/' + f.slice(0, -3) + '/')];
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url!, 'http://localhost');
    if (pathname === '/check') {
      response.setHeader('Content-Type', 'text/html');
      response.end(`<!doctype html><body><script>
        (async () => {
          const errors = [];
          for (const path of ${JSON.stringify(pages)}) {
            const frame = document.createElement('iframe');
            const ready = new Promise(resolve => frame.onload = resolve);
            frame.src = path;
            document.body.append(frame);
            await ready;
            const doc = frame.contentDocument;
            await doc.fonts.ready;
            for (const width of [320, 390, 760, 800, 880, 900, 1024, 1440]) {
              frame.width = width;
              frame.height = 900;
              const main = doc.querySelector('main');
              const style = getComputedStyle(main);
              if (doc.documentElement.scrollWidth > width ||
                  (width <= 390 && (style.paddingLeft !== '20px' || style.paddingRight !== '20px')) ||
                  (width === 1440 && main.clientWidth - parseFloat(style.paddingLeft) * 2 !== 800)) {
                errors.push(path + ' at ' + width);
              }
              // Footer: short pages end exactly at the viewport bottom; long pages end below it.
              const footer = doc.querySelector('footer').getBoundingClientRect().bottom + doc.defaultView.scrollY;
              if (footer < doc.documentElement.clientHeight - 1 ||
                  (width === 1440 && ['/contact/', '/404.html'].includes(path) &&
                    Math.abs(footer - doc.documentElement.clientHeight) > 1)) {
                errors.push(path + ' footer at ' + width);
              }
              // Header fox: 44-48px tall below 900px, 56-72px from 900px, never wider than its column, one link home.
              const fox = doc.querySelector('.masthead .wordmark svg').getBoundingClientRect();
              const mark = doc.querySelector('.masthead .wordmark').getBoundingClientRect();
              const wantMin = width >= 900 ? 56 : 44;
              const wantMax = width >= 900 ? 72 : 48;
              if (fox.height < wantMin || fox.height > wantMax || fox.left < 0 || fox.right > width ||
                  fox.left < mark.left - 1 || doc.querySelectorAll('.masthead .wordmark').length !== 1) {
                errors.push(path + ' header fox at ' + width);
              }
              if (width >= 900 && fox.bottom <= doc.querySelector('.masthead').getBoundingClientRect().bottom) {
                errors.push(path + ' header fox does not hang at ' + width);
              }
              // Article section counters stay on one line.
              if (width >= 900) {
                for (const h2 of doc.querySelectorAll('.article-body h2')) {
                  if (parseFloat(getComputedStyle(h2, '::before').height) > 20) errors.push(path + ' counter wraps at ' + width);
                }
              }
              // Post nav: the direction label sits above the title.
              for (const link of doc.querySelectorAll('.post-nav a')) {
                const label = link.querySelector('.label').getBoundingClientRect();
                const title = link.querySelector('.nav-title').getBoundingClientRect();
                if (title.top < label.bottom - 1) errors.push(path + ' post nav at ' + width);
              }
              // Labels are uppercase and not the body face.
              for (const label of doc.querySelectorAll('.label')) {
                const labelStyle = getComputedStyle(label);
                if (labelStyle.textTransform !== 'uppercase' || labelStyle.fontSize !== '11px' ||
                    labelStyle.fontFamily === getComputedStyle(doc.body).fontFamily) {
                  errors.push(path + ' label at ' + width);
                  break;
                }
              }
            }
            frame.remove();
          }
          document.body.textContent = errors.join(', ') || 'PASS';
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
    for (const theme of ['light', 'dark']) {
      const { stdout } = await promisify(execFile)(process.env.CHROMIUM!, [
        '--headless', '--disable-background-networking', '--disable-dev-shm-usage',
        '--user-data-dir=' + resolve('.next/browser'), '--virtual-time-budget=20000',
        ...(theme === 'dark' ? ['--force-dark-mode'] : []),
        '--dump-dom', 'http://127.0.0.1:' + address.port + '/check',
      ], { timeout: 45000 });
      assert.match(stdout, /<body>PASS<\/body>/);
    }
  } finally {
    server.close();
  }
});

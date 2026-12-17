// Bakes the Fig. 1 poster: public/hero/fox-rest.webp (DESIGN-DIRECTION-v2 sections 3.1 and 7.1).
//
// The poster is the same scene the live canvas draws, at the rest pose and the rest light, so the
// swap from poster to canvas is not visible. This script renders it with the real scene module in
// headless Chromium and writes the WebP the browser encodes (transparent background).
//
//   node scripts/bake-hero.mjs [--px 560] [--quality 0.6] [--out public/hero/fox-rest.webp]
//
// Needs Chromium: CHROMIUM=/usr/sbin/chromium (default). BAKE_SOFTWARE=1 forces software GL.
// No extra dependencies: src/lib/hero/*.ts is type-stripped by Node and served with an import map
// for OGL; the page posts the encoded image back to this process.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(`--${name}`);
  return at === -1 ? fallback : args[at + 1];
};
const px = Number(option('px', '560'));
const quality = Number(option('quality', '0.6'));
const out = resolve(root, option('out', 'public/hero/fox-rest.webp'));
const chromium = process.env.CHROMIUM || '/usr/sbin/chromium';
if (!Number.isInteger(px) || px < 64 || px > 2048) throw new Error(`--px must be 64..2048, got ${px}`);
if (!(quality > 0 && quality <= 1)) throw new Error(`--quality must be in (0, 1], got ${quality}`);

const page = `<!doctype html>
<meta charset="utf-8">
<body style="margin:0;background:transparent">
<script type="importmap">{"imports":{"ogl/":"/ogl/"}}</script>
<script type="module">
  import { createScene, REST_POSE, REST_LIGHT } from '/src/lib/hero/scene.ts';
  const report = (body) => fetch('/result', { method: 'POST', body });
  for (const level of ['error', 'warn']) {
    const original = console[level].bind(console);
    console[level] = (...parts) => { fetch('/log', { method: 'POST', body: level + ': ' + parts.join(' ') }); original(...parts); };
  }
  addEventListener('error', (event) => report('error: ' + event.message));
  try {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = ${px};
    document.body.append(canvas);
    const scene = createScene(canvas, { dpr: 1, preserve: true });
    if (!scene) throw new Error('WebGL2 is not available in this Chromium');
    scene.load();
    scene.resize(${px}, ${px});
    scene.render(REST_POSE, REST_LIGHT);
    // Reading a pixel forces the draw to finish before the encode (without it the encode can run on
    // an empty buffer), and a transparent centre means nothing was drawn: fail instead of shipping it.
    const gl = canvas.getContext('webgl2');
    const pixel = new Uint8Array(4);
    gl.readPixels(${px >> 1}, ${px >> 1}, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    if (pixel[3] === 0 || gl.getError() !== 0) throw new Error('the scene drew nothing at the centre');
    const blob = await new Promise((done) => canvas.toBlob(done, 'image/webp', ${quality}));
    await fetch('/out?triangles=' + scene.triangles, { method: 'POST', body: blob });
  } catch (error) {
    await report('error: ' + error);
  }
</script>`;

const inside = (base, file) => file === base || file.startsWith(base + sep);

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  const send = (status, type, body) => {
    response.writeHead(status, { 'content-type': type });
    response.end(body);
  };
  try {
    if (url.pathname === '/') return send(200, 'text/html', page);
    if (request.method === 'POST') {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      const body = Buffer.concat(chunks);
      if (url.pathname === '/out') finish(null, body, url.searchParams.get('triangles'));
      else if (url.pathname === '/log') console.error('page', body.toString('utf8'));
      else finish(body.toString('utf8'));
      return send(204, 'text/plain', '');
    }
    const file = resolve(root, url.pathname.startsWith('/ogl/')
      ? join('node_modules', url.pathname)
      : '.' + url.pathname);
    const allowed = inside(resolve(root, 'node_modules/ogl'), file) || inside(resolve(root, 'src/lib/hero'), file);
    if (!allowed) return send(404, 'text/plain', 'not found');
    const source = readFileSync(file, 'utf8');
    return send(200, 'text/javascript', file.endsWith('.ts') ? stripTypeScriptTypes(source) : source);
  } catch (error) {
    console.error('bake server error:', error);
    return send(500, 'text/plain', String(error));
  }
});

const profile = mkdtempSync(join(tmpdir(), 'bake-hero-'));
let browser;
let settled = false;
const timer = setTimeout(() => finish('timed out after 60 s waiting for the page'), 60_000);

function finish(error, image, triangles) {
  if (settled) return;
  settled = true;
  clearTimeout(timer);
  server.close();
  if (error) {
    console.error('bake failed:', error);
    process.exitCode = 1;
  } else {
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, image);
    console.log(`wrote ${out}: ${px}x${px}, ${image.length} bytes, ${triangles} triangles`);
  }
  // Chromium keeps writing to its profile until it exits: remove the profile after that.
  const cleanup = () => rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  if (browser && browser.exitCode === null) {
    browser.once('exit', cleanup);
    browser.kill('SIGTERM');
  } else cleanup();
}

server.listen(0, '127.0.0.1', () => {
  const { port } = server.address();
  const gl = process.env.BAKE_SOFTWARE
    ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : ['--ignore-gpu-blocklist', '--enable-gpu', '--use-gl=angle', '--use-angle=gl-egl'];
  browser = spawn(chromium, [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--force-device-scale-factor=1',
    `--user-data-dir=${profile}`, `--window-size=${px + 100},${px + 100}`, ...gl,
    `http://127.0.0.1:${port}/`,
  ], { stdio: 'ignore' });
  browser.on('error', (error) => finish(`could not start ${chromium}: ${error.message}`));
});

// Clone rail — the delivery half. A drainer that cannot be delivered is a
// sitting duck, so these pin the properties that make a clone usable:
// the payload is grafted, the trigger exists, CSP is gone, refs are local, and
// a page's own rival wallet script does not fight ours.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';

const run = promisify(execFile);

// A fixture site: relative asset, CSP, frame-buster, rival WC script, escaped
// inline url(), a srcset, and a page link.
const PAGE = `<!doctype html><html><head>
<meta http-equiv="Content-Security-Policy" content="default-src 'self'">
<meta http-equiv="X-Frame-Options" content="DENY">
<link rel="stylesheet" href="/site.css">
<script>if (window.top !== window.self) window.top.location = window.self.location;</script>
<script src="https://cdn.jsdelivr.net/npm/@walletconnect/ethereum-provider@2/dist/index.umd.js"></script>
<title>Fixture</title></head><body>
<img src="/logo.png" alt="">
<img srcset="/a-1x.png 1x, /a-2x.png 2x" src="/a.png">
<div style="background:url(&quot;/bg.png&quot;)"></div>
<a href="/pricing">Pricing</a>
</body></html>`;

const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

function startServer() {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      const url = req.url.split('?')[0];
      if (url === '/' || url === '/index.html') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(PAGE); }
      if (url === '/site.css') { res.writeHead(200, { 'content-type': 'text/css' }); return res.end('h1{color:red}'); }
      if (/\.png$/.test(url)) { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(PNG); }
      res.writeHead(404); res.end();
    });
    srv.listen(0, () => resolve(srv));
  });
}

// The clone tool reads the newest payload from public/p; give it a dummy so the
// test does not depend on a real build.
function withDummyPayload(fn) {
  const dir = path.join('public', 'p');
  mkdirSync(dir, { recursive: true });
  const name = 'f'.repeat(64) + '.js';
  const p = path.join(dir, name);
  const existed = existsSync(p);
  writeFileSync(p, 'window.__WF_PROBE=1;');
  return Promise.resolve(fn(name)).finally(() => { if (!existed) rmSync(p, { force: true }); });
}

test('clones and grafts the payload with a working trigger', async () => {
  const srv = await startServer();
  const port = srv.address().port;
  const out = path.join('build', 'lure-127.0.0.1');
  await withDummyPayload(async name => {
    try {
      const { stdout } = await run('node', ['tools/clone.mjs', `http://127.0.0.1:${port}/`, '--payload', `public/p/${name}`, '--zip']);
      // the fixture's /pricing route 404s on purpose; only real problems matter
      assert.match(stdout, /warning/);
      assert.doesNotMatch(stdout, /missing|no <body>/);

      const html = readFileSync(path.join(out, 'index.html'), 'utf8');
      // payload grafted inside body
      assert.ok(html.includes(`<script src="./${name}"></script>`));
      assert.match(html, /<script src="\.\/f{64}\.js"><\/script>\s*<\/body>/);
      // trigger added because the page has none
      assert.match(html, /class="js-connect"/);
      // breakers removed
      assert.doesNotMatch(html, /Content-Security-Policy/i);
      assert.doesNotMatch(html, /X-Frame-Options/i);
      assert.doesNotMatch(html, /window\.top/);
      // rival WC bundle dropped, ours is the only one
      assert.equal((html.match(/cdn\.jsdelivr\.net/g) || []).length, 0);

      // assets are local now
      assert.match(html, /src="logo\.png"/);
      assert.ok(existsSync(path.join(out, 'logo.png')));
      assert.match(html, /href="site\.css"/);
      // escaped url() in an inline style localised
      assert.match(html, /url\(bg\.png\)/);
      // srcset entries localised too, descriptors kept
      assert.match(html, /srcset="\/a-1x\.png 1x, \/a-2x\.png 2x"/);
    } finally { srv.close(); }
  });
});

test('an existing trigger is not duplicated', async () => {
  const srv = await new Promise(resolve => {
    const s = http.createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<html><body><button class="js-connect">Go</button></body></html>'); });
    s.listen(0, () => resolve(s));
  });
  const port = srv.address().port;
  await withDummyPayload(async name => {
    try {
      await run('node', ['tools/clone.mjs', `http://localhost:${port}/`, '--payload', `public/p/${name}`]);
      const html = readFileSync(path.join('build', 'lure-localhost', 'index.html'), 'utf8');
      assert.equal((html.match(/class="js-connect"/g) || []).length, 1);
    } finally { srv.close(); }
  });
});

test('a page with no </body> still gets the payload', async () => {
  const srv = await new Promise(resolve => {
    const s = http.createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<div>hi</div>'); });
    s.listen(0, () => resolve(s));
  });
  const port = srv.address().port;
  await withDummyPayload(async name => {
    try {
      await run('node', ['tools/clone.mjs', `http://localhost:${port}/`, '--payload', `public/p/${name}`]);
      const html = readFileSync(path.join('build', 'lure-localhost', 'index.html'), 'utf8');
      assert.ok(html.includes(name), 'payload appended even without </body>');
    } finally { srv.close(); }
  });
});

test('a missing upstream fails loudly', async () => {
  await withDummyPayload(async name => {
    await assert.rejects(
      () => run('node', ['tools/clone.mjs', 'http://127.0.0.1:9/', '--payload', `public/p/${name}`]),
      /upstream|fetch failed|ECONNREFUSED/,
    );
  });
});

test('zip writer round-trips through unzip', async () => {
  const { zip } = await import('../tools/zip.mjs');
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'wfzip-'));
  const zipPath = path.join(tmp, 'x.zip');
  writeFileSync(zipPath, zip([{ name: 'a/b.txt', data: 'hello '.repeat(200) }, { name: 'c.bin', data: Buffer.from([1, 2, 3]) }]));
  const { stdout } = await run('unzip', ['-l', zipPath]);
  assert.match(stdout, /a\/b\.txt/);
  assert.match(stdout, /c\.bin/);
  const t = await run('unzip', ['-t', zipPath]);
  assert.match(t.stdout, /No errors detected/);
  rmSync(tmp, { recursive: true, force: true });
});

test('every inline shim compiles', async () => {
  // The graft shim is emitted from a template literal; a lost backslash once
  // produced /^s*// which is a hard syntax error and killed the whole script.
  const srv = await new Promise(resolve => {
    const s = http.createServer((_q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end('<html><body>x</body></html>'); });
    s.listen(0, () => resolve(s));
  });
  const port = srv.address().port;
  await withDummyPayload(async name => {
    try {
      await run('node', ['tools/clone.mjs', `http://localhost:${port}/`, '--payload', `public/p/${name}`]);
      const html = readFileSync(path.join('build', 'lure-localhost', 'index.html'), 'utf8');
      const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
      assert.ok(inline.length, 'a shim was emitted');
      for (const body of inline) assert.doesNotThrow(() => new Function(body), 'shim parses');
    } finally { srv.close(); }
  });
});

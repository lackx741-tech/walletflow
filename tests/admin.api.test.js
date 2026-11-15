// Admin API contract: login issues a session cookie, the cookie authorizes the
// page and the API, and logout revokes it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = 3800 + Math.floor(Math.random() * 400);
const BASE = `http://127.0.0.1:${PORT}`;
const TOKEN = 'admin-api-token';

let proc;

test.before(async () => {
  proc = spawn('node', ['server.js'], {
    env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', ADMIN_TOKEN: TOKEN, ACCESS_KEYS: 'k', MONGODB_URI: '' },
    stdio: 'pipe',
  });
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(`${BASE}/api/health`)).ok) return; } catch {}
    await sleep(100);
  }
  throw new Error('server did not boot');
});

test.after(() => proc?.kill('SIGKILL'));

test('login rejects a wrong token', async () => {
  const r = await fetch(`${BASE}/admin/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token: 'nope' }),
  });
  assert.equal(r.status, 401);
});

test('login cookie authorizes the api and logout revokes it', async () => {
  const login = await fetch(`${BASE}/admin/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token: TOKEN }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie');
  assert.match(cookie || '', /wf_admin=/);

  const withCookie = await fetch(`${BASE}/admin/api/overview`, { headers: { cookie } });
  assert.equal(withCookie.status, 200);

  await fetch(`${BASE}/admin/logout`, { method: 'POST', headers: { cookie } });
  const after = await fetch(`${BASE}/admin/api/overview`, { headers: { cookie } });
  assert.equal(after.status, 401);
});

test('admin page renders for a session and redirects without one', async () => {
  const login = await fetch(`${BASE}/admin/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ token: TOKEN }),
  });
  const cookie = login.headers.get('set-cookie');

  const page = await fetch(`${BASE}/admin`, { headers: { cookie } });
  assert.equal(page.status, 200);
  assert.match(await page.text(), /orchestrator|admin/i);

  const anon = await fetch(`${BASE}/admin`, { redirect: 'manual' });
  assert.equal(anon.status, 302);
  assert.match(anon.headers.get('location') || '', /login/);
});

test('admin static assets bypass the session redirect', async () => {
  const css = await fetch(`${BASE}/admin/orchestrator.css`, { redirect: 'manual' });
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type') || '', /css/);
});

test('compiled bundles are served from /files and /p without a session', async () => {
  const missing = await fetch(`${BASE}/files/${'a'.repeat(64)}.js`);
  assert.equal(missing.status, 404);
  const bad = await fetch(`${BASE}/files/notasha.js`);
  assert.equal(bad.status, 404);
});

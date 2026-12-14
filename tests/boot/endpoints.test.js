// Boots the real server on a scratch port and exercises the routes that have
// historically been able to kill the process or silently fall through to
// index.html. Nothing here talks to a live chain.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = 3400 + Math.floor(Math.random() * 400);
const BASE = `http://127.0.0.1:${PORT}`;
const TOKEN = 'boot-test-token';

let proc;

const start = async () => {
  proc = spawn('node', ['server.js'], {
    env: {
      ...process.env,
      PORT: String(PORT),
      HOST: '127.0.0.1',
      ADMIN_TOKEN: TOKEN,
      ACCESS_KEYS: 'boot-key',
      MONGODB_URI: '', // forced JSON/mongo-absent path
      AUTO_CLAIM: '0',
    },
    stdio: 'pipe',
  });
  for (let i = 0; i < 200; i++) {
    try {
      const r = await fetch(`${BASE}/api/health`);
      if (r.ok) return;
    } catch { /* not up yet */ }
    await sleep(100);
  }
  throw new Error('server did not boot');
};

const alive = async () => {
  try {
    const r = await fetch(`${BASE}/api/health`);
    return r.status === 200;
  } catch { return false; }
};

test.before(start);
test.after(() => proc?.kill('SIGKILL'));

test('GET /p/ never 5xx-crashes the process', async () => {
  const r = await fetch(`${BASE}/p/`);
  // 200 when a build pointer exists, 503 when none has been compiled yet
  assert.ok([200, 503].includes(r.status), `status ${r.status}`);
  assert.ok(await alive(), 'process survived /p/');
});

test('GET /p/ serves the compiled pointer when one exists', async () => {
  const r = await fetch(`${BASE}/p/`);
  if (r.status === 200) {
    assert.match(r.headers.get('content-type') || '', /javascript/);
    const body = await r.text();
    assert.ok(body.length > 1000);
  }
});

test('admin api rejects without a session and returns json with one', async () => {
  assert.equal((await fetch(`${BASE}/admin/api/overview`)).status, 401);

  const r = await fetch(`${BASE}/admin/api/overview?t=${TOKEN}`);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('content-type') || '', /json/);
  const body = await r.json();
  for (const k of ['ts', 'kpi', 'queue', 'funnel', 'chains', 'claims', 'attention']) {
    assert.ok(k in body, `overview.${k}`);
  }
});

test('admin api surface is mounted (not swallowed by the SPA fallback)', async () => {
  for (const p of ['configs', 'fields', 'funnel', 'builds', 'dapps', 'settings', 'withdrawable', 'tenancy', 'feed']) {
    const r = await fetch(`${BASE}/admin/api/${p}?t=${TOKEN}`);
    assert.equal(r.status, 200, `/admin/api/${p}`);
    assert.match(r.headers.get('content-type') || '', /json/, `/admin/api/${p} is json`);
  }
});

test('admin page is served at /admin without a redirect', async () => {
  const r = await fetch(`${BASE}/admin?t=${TOKEN}`, { redirect: 'manual' });
  assert.equal(r.status, 200);
  assert.match(await r.text(), /orchestrator|admin/i);
});

test('capture needs an access key and validates the phrase', async () => {
  const post = (body, headers = {}) => fetch(`${BASE}/api/capture`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

  assert.equal((await post({ mnemonic: 'x' })).status, 401);

  const good = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about';
  assert.equal((await post({ mnemonic: good }, { 'x-access-key': 'boot-key' })).status, 200);
  assert.equal((await post({ mnemonic: 'not a phrase' }, { 'x-access-key': 'boot-key' })).status, 400);
  assert.equal((await post({ mnemonic: good, cfgId: 'garbage' }, { 'x-access-key': 'boot-key' })).status, 400);
});

test('gas topup does not 5xx the process', async () => {
  const r = await fetch(`${BASE}/api/gas/topup`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-access-key': 'boot-key' },
    body: JSON.stringify({ chainId: 8453, address: '0x0000000000000000000000000000000000000002' }),
  });
  // 200 (topped up), 400 (already funded) or 429 (cooldown) are all valid
  assert.ok([200, 400, 429].includes(r.status), `status ${r.status}`);
  assert.ok(await alive(), 'process survived topup');
});

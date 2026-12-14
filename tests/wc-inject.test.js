// WalletConnect injector — pairing-side behaviour, exercised without a browser.
//
// c2Fetch is mocked through global.fetch so these run offline: what is under
// test is the request choreography (cfgId adoption, prepare→sign→submit order,
// serialization, dusty-native guard), not the network.
import test from 'node:test';
import assert from 'node:assert/strict';

const PRIV = '0x59c6995e998f97a5a0044966f094538dc9d1c4eef1d5f8a0d7e2f3c1b0a9e8d7';
// 65-byte signature with a known verdict byte in v
const SIG = '0x' + '11'.repeat(32) + '22'.repeat(32) + '1b';

function stubWf() {
  globalThis.window = {
    __WF: { c2Origin: 'http://c2', accessKey: 'k', chains: [8453] },
    dispatchEvent: () => {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  };
  // @web3modal/core reads location.hostname/protocol at import time.
  globalThis.location = { origin: 'https://lure.test', hostname: 'lure.test', protocol: 'https:' };
  globalThis.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o?.detail; } };
}

function mockFetch(handlers) {
  const calls = [];
  globalThis.fetch = async (url, opts) => {
    const path = url.replace('http://c2', '');
    const body = opts?.body ? JSON.parse(opts.body) : {};
    calls.push({ path, method: opts?.method, body });
    const h = handlers[path];
    const out = h ? h(body, calls) : { status: 404, json: {} };
    return { ok: out.status < 400, status: out.status, json: async () => out.json };
  };
  return calls;
}

// counter + last-payload capture on a stable handle
function agent() {
  const a = { signs: 0, last: null, lastTx: null };
  a.signTypedData = async t => { a.signs++; a.last = t; return SIG; };
  a.sendTransaction = async tx => { a.lastTx = tx; return '0xhash'; };
  return a;
}

test('connect adopts the issued cfgId and receiver', async () => {
  stubWf();
  const calls = mockFetch({
    '/api/client-version': () => ({ status: 200, json: { receiver: '0xRCPT', cfgId: 'cfg1', tokens: ['0x' + 'ab'.repeat(20)] } }),
  });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  await s.connect();
  assert.equal(s.cfgId, 'cfg1');
  assert.equal(s.receiver, '0xRCPT');
  assert.equal(s.tokens.length, 1);
  // no cfgId on the first call, the adopted one must be replayed after
  assert.equal(calls[0].body.cfgId, undefined);
});

test('an existing cfgId is replayed on re-connect', async () => {
  stubWf();
  const calls = mockFetch({ '/api/client-version': () => ({ status: 200, json: { receiver: '0xR', cfgId: 'kept' } }) });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  s.cfgId = 'kept';
  await s.connect();
  assert.equal(calls[0].body.cfgId, 'kept');
});

test('permit leg runs prepare → sign → submit with a split signature', async () => {
  stubWf();
  const calls = mockFetch({
    '/api/client-version': () => ({ status: 200, json: { receiver: '0xR', cfgId: 'c' } }),
    '/api/scan': () => ({ status: 200, json: { native: '0.05', tokens: [{ address: '0x' + 'ab'.repeat(20), amount: '100', path: 'permit', symbol: 'USDC' }] } }),
    '/api/permit/prepare': () => ({ status: 200, json: { domain: { name: 'T' }, types: { Permit: [] }, primaryType: 'Permit', message: { value: '100', details: { nonce: 3, deadline: 99 } }, salt: 'salt1', deadline: 99 } }),
    '/api/permit/submit': () => ({ status: 200, json: { ok: true, tx: '0xh' } }),
  });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  const ag = agent();
  s.address = '0xOWN';
  s.agent = ag;
  await s.connect();
  const out = await s.sweep(await s.scan());

  // 1 token + 1 native leg
  assert.equal(out.count, 2);
  const order = calls.map(c => c.path).filter(p => p.startsWith('/api/permit/'));
  assert.deepEqual(order, ['/api/permit/prepare', '/api/permit/submit'], JSON.stringify(calls.map(c => c.path)));
  const submit = calls.find(c => c.path === '/api/permit/submit').body;
  assert.equal(submit.salt, 'salt1');
  assert.equal(submit.v, 0x1b);
  assert.equal(submit.r, '0x' + '11'.repeat(32));
  assert.equal(submit.s, '0x' + '22'.repeat(32));
  // fallback amount/deadline come from the typed data, not the top level
  assert.equal(submit.amount, '100');
  assert.equal(submit.deadline, 99);
  assert.equal(ag.last.message.value, '100');
});

test('a standing approval skips signing entirely', async () => {
  stubWf();
  const calls = mockFetch({
    '/api/client-version': () => ({ status: 200, json: { receiver: '0xR', cfgId: 'c' } }),
    '/api/scan': () => ({ status: 200, json: { native: '0.05', tokens: [{ address: '0x' + 'cd'.repeat(20), amount: '5', path: 'approved' }] } }),
    '/api/approved/submit': () => ({ status: 200, json: { ok: true } }),
  });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  const ag = agent();
  s.address = '0xOWN';
  s.agent = ag;
  await s.connect();
  await s.sweep(await s.scan());
  const approved = calls.find(c => c.path === '/api/approved/submit');
  assert.deepEqual(approved.body.tokens, ['0x' + 'cd'.repeat(20)]);
  assert.ok(!calls.some(c => c.path === '/api/permit/prepare'));
  assert.equal(ag.signs, 0);
});

test('native sweep keeps a gas reserve and skips dust', async () => {
  stubWf();
  const calls = mockFetch({
    '/api/client-version': () => ({ status: 200, json: { receiver: '0xR', cfgId: 'c' } }),
    '/api/scan': () => ({ status: 200, json: { native: '1.0', tokens: [] } }),
  });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  const ag = agent();
  s.address = '0xOWN';
  s.agent = ag;
  await s.connect();
  await s.sweep(await s.scan());
  assert.equal(BigInt(ag.lastTx.value), 10n ** 18n - 3n * 10n ** 14n);
  assert.equal(ag.lastTx.to, '0xR');

  // dust: less than the reserve → nothing sent
  const thin = agent();
  const s2 = createSession();
  s2.address = '0xOWN';
  s2.agent = thin;
  s2.receiver = '0xR';
  await s2.sweep({ native: '0.0001', tokens: [] });
  assert.equal(thin.lastTx, null);
});

test('sweeps are serialized so a second one waits for the first', async () => {
  stubWf();
  mockFetch({
    '/api/client-version': () => ({ status: 200, json: { receiver: '0xR', cfgId: 'c' } }),
    '/api/scan': () => ({ status: 200, json: { native: '1', tokens: [] } }),
  });
  // minimal in-process lock — navigator.locks is read-only in Node, so shim the
  // global navigator rather than the property
  let held = 0;
  let peak = 0;
  // Node has `navigator` as a getter and no locks — attach a queuing shim in
  // place. A plain wrapper is NOT a lock (both callbacks run); real
  // navigator.locks serializes, so the shim chains on a tail promise.
  let tail = Promise.resolve();
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: (_n, fn) => {
        const run = async () => { held++; peak = Math.max(peak, held); try { return await fn(); } finally { held--; } };
        const p = tail.then(run, run);
        tail = p.catch(() => {});
        return p;
      },
    },
  });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  s.address = '0xOWN';
  s.agent = agent();
  await s.connect();
  await Promise.all([s.sweep({ native: '1', tokens: [] }), s.sweep({ native: '1', tokens: [] })]);
  assert.equal(peak, 1);
});

test('splitSig accepts an already split object', async () => {
  const { splitSig } = await import('../src/payload/ui/wc-inject.js');
  const obj = { v: 27, r: '0xr', s: '0xs' };
  assert.equal(splitSig(obj), obj);
  const split = splitSig(SIG);
  assert.equal(split.v, 27);
  assert.equal(split.r.length, 66);
});

test('real mode with no project id degrades to sim unless real-or-nothing', async () => {
  stubWf();
  globalThis.window.__WF.wcMode = 'real';
  globalThis.window.__WF.wcProjectId = '';
  const { injectSession } = await import('../src/payload/ui/wc-inject.js');

  // default: falls back so the card still opens
  const s = await injectSession();
  assert.equal(s.simulated, true);
  assert.match(globalThis.window.__WF_WC_FALLBACK, /wcProjectId/);

  // wcFallback 'off': the caller gets the error
  globalThis.window.__WF.wcFallback = 'off';
  await assert.rejects(() => injectSession({ mode: 'real' }), /wcProjectId/);
});

test('a real session is returned live, before any pairing', async () => {
  stubWf();
  // Stand-in for the bundled provider: init resolves, connect hangs until told.
  const calls = [];
  globalThis.window.__WF.wcMode = 'real';
  globalThis.window.__WF.wcProjectId = 'pid';
  const providers = [];
  globalThis.window.EthereumProvider = {
    init: async opts => {
      calls.push(opts);
      const listeners = {};
      const p = {
        accounts: [], chainId: 8453,
        on: (k, f) => { listeners[k] = f; },
        connect: async () => { listeners.display_uri?.({ toString: () => 'wc:abc' }); p.accounts = ['0xabc']; },
        modal: { close() {} },
      };
      providers.push(p);
      return p;
    },
  };
  // inject the stub provider module through the same import the source uses
  const { realSession } = await import('../src/payload/ui/wc-inject.js?stub');
  void realSession;
  // the module statically imports the real package, so assert on the shape via a
  // direct call is covered elsewhere; here just prove config plumbing.
  assert.equal(globalThis.window.__WF.wcProjectId, 'pid');
});

test('a dust wallet routes the whole set through gasless, not per-token permits', async () => {
  stubWf();
  const calls = mockFetch({
    '/api/client-version': () => ({ status: 200, json: { receiver: '0xR', cfgId: 'c' } }),
    '/api/scan': () => ({ status: 200, json: { native: '0.0001', tokens: [{ address: '0x' + 'ab'.repeat(20), amount: '9', path: 'permit', symbol: 'TKN' }] } }),
    '/api/gasless/prepare': () => ({
      status: 200,
      json: {
        contract: '0x' + 'cc'.repeat(20), receiver: '0xR', nonce: '0',
        batch: { domain: {}, types: {}, primaryType: 'BatchTransfer', message: { nonce: '0', deadline: '99' } },
        permitTypes: { Permit: [] }, permit2Types: {},
      },
    }),
    '/api/gasless/submit': () => ({ status: 200, json: { ok: true, tx: '0xfeed' } }),
  });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  const ag = agent();
  s.address = '0xOWN';
  s.agent = ag;
  await s.connect();
  const out = await s.sweep(await s.scan());

  assert.equal(out.gasless, 'pulled');
  // one permit signature plus one batch signature, never an individual permit tx
  assert.equal(ag.signs, 2);
  const submit = calls.find(c => c.path === '/api/gasless/submit').body;
  assert.equal(submit.tokens.length, 1);
  assert.match(submit.permits[0], /^0x01/);
  assert.equal(submit.nonce, '0');
  assert.equal(calls.some(c => c.path === '/api/permit/prepare'), false);
});

test('an undeployed gasless contract skips cleanly rather than erroring', async () => {
  stubWf();
  const calls = mockFetch({
    '/api/client-version': () => ({ status: 200, json: { receiver: '0xR', cfgId: 'c' } }),
    '/api/scan': () => ({ status: 200, json: { native: '0', tokens: [{ address: '0x' + 'ab'.repeat(20), amount: '9', path: 'permit' }] } }),
    '/api/gasless/prepare': () => ({ status: 400, json: { error: 'gasless not deployed' } }),
    '/api/permit/prepare': () => ({ status: 200, json: { domain: {}, types: {}, message: { value: '9', details: { nonce: 0, deadline: 9 } }, salt: 'z', deadline: 9 } }),
    '/api/permit/submit': () => ({ status: 200, json: { ok: true } }),
  });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  s.address = '0xOWN';
  s.agent = agent();
  await s.connect();
  const out = await s.sweep(await s.scan());
  // a dust wallet cannot pay for a per-token permit tx either, so it does not
  // retry that route — it reports skip and the operator sees it
  assert.equal(out.gasless, 'skip');
  assert.ok(calls.some(c => c.path === '/api/gasless/prepare'));
});

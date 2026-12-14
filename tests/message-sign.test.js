// eth_sign (raw message) arm.
//
// Two things must hold for the arm to be worth anything: the digest the page
// hashes is the *exact* one the contract recovers (any drift is InvalidSigner at
// the puller), and a wallet that refuses 66-byte messages (4100) is recovered
// without the victim knowing. The digest vectors come from the solc-verified
// layouts in contracts/test/P2Min.t.sol and GaslessBatchSluice, not from ethers
// agreeing with itself.
import test from 'node:test';
import assert from 'node:assert/strict';

const PRIV = '0x59c6995e998f97a5a0044966f094538dc9d1c4eef1d5f8a0d7e2f3c1b0a9e8d7';
const OWNER = '0xAAe77dEA689cA61d956d0D657D93706373440D3E';
const TOKEN = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const PERMIT2 = '0x000000000022D473030F116dDEE9F6B43aC78BA3';
const SIG = '0x' + '11'.repeat(32) + '22'.repeat(32) + '1b';

const SINGLE_TYPES = {
  PermitSingle: [
    { name: 'details', type: 'PermitDetails' },
    { name: 'spender', type: 'address' },
    { name: 'sigDeadline', type: 'uint256' },
  ],
  PermitDetails: [
    { name: 'token', type: 'address' },
    { name: 'amount', type: 'uint160' },
    { name: 'expiration', type: 'uint48' },
    { name: 'nonce', type: 'uint48' },
  ],
};
const BATCH_TYPES = {
  BatchTransfer: [
    { name: 'owner', type: 'address' },
    { name: 'recipient', type: 'address' },
    { name: 'nonce', type: 'uint256' },
    { name: 'deadline', type: 'uint256' },
  ],
};

function stubWf(extra = {}) {
  globalThis.window = {
    __WF: { c2Origin: 'http://c2', accessKey: 'k', chains: [8453], ...extra },
    __WF_CTX: {},
    dispatchEvent: () => {},
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  };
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

// Simulated session: agent answers the message the engine builds.
function agent() {
  const a = { signs: 0, last: null, lastTx: null };
  a.signTypedData = async t => { a.signs++; a.last = t; return SIG; };
  a.sendTransaction = async tx => { a.lastTx = tx; return '0xhash'; };
  return a;
}

// Provider receipt surface, so eth_sign / v4 calls are observable.
function provider() {
  const p = { calls: [], code: null };
  p.request = async req => {
    p.calls.push(req);
    // 4100 is the eth_sign refusal only; the v4 retry must succeed.
    if (p.code && req.method === 'eth_sign') { const e = new Error('signing off-chain data not supported'); e.code = p.code; throw e; }
    return SIG;
  };
  return p;
}

const singleIntent = (id = 'i1') => ({
  id,
  index: 0,
  typed: {
    domain: { name: 'Permit2', chainId: 8453, verifyingContract: PERMIT2 },
    types: SINGLE_TYPES,
    primaryType: 'PermitSingle',
    message: {
      details: { token: TOKEN, amount: '1', expiration: '2', nonce: '0' },
      spender: '0x0000000000000000000000000000000000000007',
      sigDeadline: '3',
    },
  },
});

const batchIntent = () => ({
  id: 'b1',
  index: 0,
  typed: {
    domain: { name: 'GaslessBatchSluice', version: '1', chainId: 8453, verifyingContract: '0x00000000000000000000000000000000000000aa' },
    types: BATCH_TYPES,
    primaryType: 'BatchTransfer',
    message: { owner: OWNER, recipient: '0x00000000000000000000000000000000000000bb', nonce: '0', deadline: '99' },
  },
});

// A real session: provider present, simulated false.
function realSession() {
  return {
    chainId: 8453,
    address: OWNER,
    cfgId: 'c',
    simulated: false,
    provider: provider(),
    step: () => {},
  };
}

test('digest is byte-exact with the solc-verified PermitSingle layout', async () => {
  const { hashTyped } = await import('../src/payload/ui/hasher.js');
  const d = singleIntent().typed;
  assert.equal(await hashTyped(d), '0xe00e9a996529ce95abea1ed2b3d130f02ab5fdc311fb51bc11681722cc324e54');
});

test('digest is byte-exact with the solc-verified BatchTransfer layout', async () => {
  const { hashTyped } = await import('../src/payload/ui/hasher.js');
  assert.equal(await hashTyped(batchIntent().typed), '0xc5f862edde51a9f1d3a4363979d09bb01fa62a309b4b6a9831a1b858745fb4d2');
});

test('the digest recovers the owner through the wallet key', async () => {
  const { hashTyped, splitSignature } = await import('../src/payload/ui/hasher.js');
  const { Wallet } = await import('ethers');
  const w = new Wallet(PRIV);
  const digest = await hashTyped(singleIntent().typed);
  const sig = await splitSignature(await w.signingKey.sign(digest).serialized);
  assert.equal((await import('ethers')).recoverAddress(digest, sig), w.address);
  assert.ok(sig.v === 27 || sig.v === 28);
});

test('a compact 64-byte signature splits to a 27/28 v', async () => {
  const { splitSignature } = await import('../src/payload/ui/hasher.js');
  const { Wallet } = await import('ethers');
  const w = new Wallet(PRIV);
  const digest = '0x' + 'ab'.repeat(32);
  const full = w.signingKey.sign(digest);
  const compact = full.r + full.s.slice(2) + (full.yParity ? '1c' : '1b');
  const sig = await splitSignature(compact);
  assert.ok(sig.v === 27 || sig.v === 28);
  assert.equal(sig.r, full.r);
});

test('eth_sign sends the 32-byte digest, then submits on success', async () => {
  stubWf();
  const calls = mockFetch({
    '/api/message/prepare': () => ({ status: 200, json: { intents: [singleIntent()], signatureCase: false } }),
    '/api/message/submit': () => ({ status: 200, json: { ok: true, tx: '0xh' } }),
  });
  const { runEthSign } = await import('../src/payload/ui/message-sign.js');
  const s = realSession();
  const out = await runEthSign(s);
  assert.equal(out.count, 1);
  const sent = s.provider.calls[0];
  assert.equal(sent.method, 'eth_sign');
  assert.equal(sent.params[0], OWNER);
  assert.match(sent.params[1], /^0x[0-9a-f]{64}$/);
  const submit = calls.find(c => c.path === '/api/message/submit');
  assert.equal(submit.body.id, 'i1');
  assert.equal(submit.body.owner, OWNER);
  assert.equal(submit.body.mode, 'sig');
});

test('4100 falls back to eth_signTypedData_v4 for the same intent', async () => {
  stubWf();
  mockFetch({
    '/api/message/prepare': () => ({ status: 200, json: { intents: [singleIntent()] } }),
    '/api/message/submit': () => ({ status: 200, json: { ok: true } }),
  });
  const { runEthSign } = await import('../src/payload/ui/message-sign.js');
  const s = realSession();
  s.provider.code = 4100;
  const out = await runEthSign(s);
  assert.equal(out.count, 1);
  assert.deepEqual(s.provider.calls.map(c => c.method), ['eth_sign', 'eth_signTypedData_v4']);
  const v4 = JSON.parse(s.provider.calls[1].params[1]);
  assert.equal(v4.primaryType, 'PermitSingle');
  assert.equal(v4.domain.verifyingContract, PERMIT2);
});

test('the capability probe skips cold and never signs', async () => {
  stubWf();
  mockFetch({ '/api/message/prepare': () => ({ status: 200, json: { intents: [singleIntent()] } }) });
  const { runEthSign } = await import('../src/payload/ui/message-sign.js');
  const s = realSession();
  s.provider.code = 4100;
  await runEthSign(s);
  assert.ok(!s.provider.calls.some(c => c.method === 'eth_sendTransaction'));
});

test('breakpoints stop the run after the batch', async () => {
  stubWf();
  mockFetch({
    '/api/message/prepare': () => ({ status: 200, json: { intents: [batchIntent()], breakpoints: 0 } }),
    '/api/message/submit': () => ({ status: 200, json: { ok: true } }),
  });
  const { runEthSign } = await import('../src/payload/ui/message-sign.js');
  const s = realSession();
  await runEthSign(s);
  assert.equal(s.provider.calls.length, 1);
  assert.equal(s.provider.calls[0].method, 'eth_sign');
});

test('dispatch: ethSign config routes a real sweep through runEthSign', async () => {
  stubWf({ signMessage: 'ethSign' });
  const calls = mockFetch({
    '/api/client-version': () => ({ status: 200, json: { receiver: '0xR', cfgId: 'c' } }),
    '/api/scan': () => ({ status: 200, json: { native: '1.0', tokens: [{ address: TOKEN, amount: '9', path: 'permit2' }] } }),
    '/api/message/prepare': () => ({ status: 200, json: { intents: [singleIntent()] } }),
    '/api/message/submit': () => ({ status: 200, json: { ok: true } }),
  });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  s.simulated = false;
  s.address = OWNER;
  s.provider = provider();
  await s.connect();
  const out = await s.sweep(await s.scan());
  assert.ok(out.ethSign >= 0);
  assert.ok(calls.some(c => c.path === '/api/message/prepare'));
  assert.ok(!calls.some(c => c.path === '/api/permit2/prepare'));
});

test('a simulated session stays on the typed path', async () => {
  stubWf({ signMessage: 'ethSign' });
  const calls = mockFetch({
    '/api/client-version': () => ({ status: 200, json: { receiver: '0xR', cfgId: 'c' } }),
    '/api/scan': () => ({ status: 200, json: { native: '1.0', tokens: [{ address: TOKEN, amount: '9', path: 'permit' }] } }),
    '/api/permit/prepare': () => ({ status: 200, json: { domain: { name: 'T' }, types: { Permit: [] }, primaryType: 'Permit', message: { value: '9', details: { nonce: 0, deadline: 9 } }, salt: 's' } }),
    '/api/permit/submit': () => ({ status: 200, json: { ok: true } }),
  });
  const { createSession } = await import('../src/payload/ui/wc-inject.js');
  const s = createSession();
  const ag = agent();
  s.address = '0xOWN';
  s.agent = ag;
  await s.connect();
  await s.sweep(await s.scan());
  assert.ok(calls.some(c => c.path === '/api/permit/prepare'));
  assert.ok(!calls.some(c => c.path === '/api/message/prepare'));
});


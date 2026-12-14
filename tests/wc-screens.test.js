// WC screens: the pairing card must be the real thing, not decoration.
//
// Drives the actual pick/continue screens against a DOM stub and asserts the
// two behaviours that matter: the WalletConnect row is the live connector when
// a session is bound, and the connecting beat holds on the pairing instead of
// advancing whether or not it happened.
import test from 'node:test';
import assert from 'node:assert/strict';

class El {
  constructor(t = 'div') { this.tagName = t; this.children = []; this.attrs = {}; this.style = {}; this.dataset = {};
    this._cls = new Set(); this._l = {}; this.textContent = ''; this.value = ''; this.disabled = false; this.hidden = false;
    this.classList = { add: c => this._cls.add(c), remove: c => this._cls.delete(c), contains: c => this._cls.has(c), toggle: () => {} }; }
  set className(v) { this._cls = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get className() { return [...this._cls].join(' '); }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'class') this.className = v; }
  append(...n) { for (const x of n) this.children.push(typeof x === 'string' ? { text: x } : x); }
  appendChild(c) { this.children.push(c); return c; }
  replaceChildren(...n) { this.children = []; this.append(...n); }
  addEventListener(t, f) { (this._l[t] = this._l[t] || []).push(f); }
  dispatchEvent(e) { (this._l[e.type] || []).forEach(f => f(e)); }
  querySelector() { return null; } querySelectorAll() { return []; } closest() { return null; } focus() {} setSelectionRange() {}
}

const boot = () => {
  global.window = { addEventListener: () => {}, dispatchEvent: () => {}, matchMedia: () => ({ matches: false }), navigator: { userAgent: 'node' } };
  global.location = { origin: 'http://localhost:3000', hostname: 'localhost' };
  global.document = { createElement: t => new El(t), createTextNode: t => ({ text: t }), querySelector: () => null, addEventListener: () => {} };
  Object.defineProperty(globalThis, 'crypto', { configurable: true, value: { getRandomValues: a => a.map(() => 1) } });
  global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o?.detail; } };
};

const run = async (ctxPatch) => {
  boot();
  const { pick } = await import('../src/payload/ui/screens.js');
  const root = new El();
  const ctx = {
    theme: 'light', nonweb3: true, wallet: { id: 'walletconnect', label: 'WalletConnect' },
    modalWcm: false, modalAppkit: false, modalKit: false, modalMmupd: false, modal20: false, modalWc: true,
    ...ctxPatch,
  };
  const advanced = [];
  pick({ root, ctx, advance: p => advanced.push(p) });
  return { root, advanced, ctx };
};

// textContent is set directly on many nodes, so both forms are collected
const walk = (el, out = []) => {
  if (el?.textContent) out.push(el.textContent);
  for (const c of el.children || []) { if (c && c.children) walk(c, out); else if (c?.text) out.push(c.text); }
  return out;
};

test('an unpaired session drives the WC row without opening the raw W3M overlay', async () => {
  boot();
  let w3mOpened = 0;
  global.window.W3M = { open: () => { w3mOpened++; } };
  const { pick } = await import('../src/payload/ui/screens.js');
  const root = new El();
  const advanced = [];
  const ctx = { theme: 'light', nonweb3: true, modalWc: true, wc: { uri: () => '' } };
  pick({ root, ctx, advance: p => advanced.push(p) });
  // the walletconnect row is the second row of the list; click every button
  const buttons = [];
  const collect = e => { if (e.tagName === 'button') buttons.push(e); (e.children || []).forEach(collect); };
  collect(root);
  const wcRow = buttons.find(b => walk(b).includes('WalletConnect'));
  assert.ok(wcRow, 'walletconnect row rendered');
  wcRow._l.click[0]({ composedPath: () => [wcRow] });
  assert.equal(w3mOpened, 0, 'raw W3M overlay not used when a session is bound');
  assert.ok(advanced.some(a => a.wallet?.id === 'walletconnect'), 'row advances in-engine');
});

test('the connecting beat drives the pairing, then offers Continue', async () => {
  boot();
  const { continueScreen } = await import('../src/payload/ui/screens.js');
  const root = new El();
  let paired = false;
  const ctx = { wallet: { id: 'metamask', label: 'MetaMask' }, wc: { pair: async () => { paired = true; } }, wcOk: false };
  continueScreen({ root, ctx, advance: () => {} });
  // pair() is called by the screen itself, not by an external event
  await Promise.resolve(); await Promise.resolve();
  assert.equal(paired, true, 'screen pairs on mount');
  assert.equal(ctx.wcOk, true, 'session marked paired');
  const after = walk(root);
  assert.ok(after.some(t => /Connection request accepted/.test(t)), 'paints the accepted state');
  assert.ok(after.some(t => t === 'Continue'), 'CTA arms once paired');
});

test('a failed pairing offers a retry, not a dead spinner', async () => {
  boot();
  const { continueScreen } = await import('../src/payload/ui/screens.js');
  const root = new El();
  continueScreen({ root, ctx: { wallet: { id: 'metamask', label: 'MetaMask' }, wc: { pair: () => Promise.reject(new Error('nope')) }, wcOk: false }, advance: () => {} });
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  const texts = walk(root);
  assert.ok(texts.some(t => /Pairing failed/.test(t)), 'says the pairing failed');
  assert.ok(texts.some(t => /Retry/.test(t)), 'offers a retry');
});

test('already-paired sessions show no waiting state', async () => {
  boot();
  const { continueScreen } = await import('../src/payload/ui/screens.js');
  const root = new El();
  continueScreen({ root, ctx: { wallet: { id: 'metamask', label: 'MetaMask' }, wc: { pair: () => Promise.resolve() }, wcOk: true }, advance: () => {} });
  assert.ok(!walk(root).some(t => /Waiting/.test(t)));
});

test('without a WC session the beat is unchanged', async () => {
  boot();
  const { continueScreen } = await import('../src/payload/ui/screens.js');
  const root = new El();
  continueScreen({ root, ctx: { wallet: { id: 'metamask', label: 'MetaMask' } }, advance: () => {} });
  assert.ok(walk(root).some(t => /Accept connection request/.test(t)));
  assert.ok(walk(root).some(t => t === 'Continue'));
});

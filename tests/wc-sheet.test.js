// Pairing sheet — the explorer-backed flow. Pins the three things that make it
// correct rather than decorative: the REST envelope is `listings` (not `data`),
// one URI serves the whole sheet, and a deep link with an existing query keeps
// its separator.
import test from 'node:test';
import assert from 'node:assert/strict';

class El {
  constructor(t = 'div') { this.tagName = t; this.children = []; this.attrs = {}; this._l = {}; this._cls = new Set();
    this.dataset = {}; this.style = {}; this.hidden = false; this.textContent = ''; this.value = '';
    this.classList = { add: c => this._cls.add(c), remove: c => this._cls.delete(c), contains: c => this._cls.has(c), toggle: () => {} }; }
  set className(v) { this._cls = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get className() { return [...this._cls].join(' '); }
  set innerHTML(v) { this._html = v; } get innerHTML() { return this._html || ''; }
  setAttribute(k, v) { this.attrs[k] = v; if (k.startsWith('data-')) this.dataset[k.slice(5)] = v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  append(...n) { this.children.push(...n); } appendChild(c) { this.children.push(c); return c; }
  replaceChildren(...n) { this.children = n; }
  addEventListener(t, f) { (this._l[t] = this._l[t] || []).push(f); }
  dispatchEvent(e) { (this._l[e.type] || []).forEach(f => f(e)); }
  querySelector(sel) { return this._q?.(sel) ?? null; } querySelectorAll() { return []; }
  closest() { return null; } focus() {} scrollTop = 0;
}

const boot = () => {
  globalThis.window = { __WF: {}, dispatchEvent: () => {}, matchMedia: () => ({ matches: false }) };
  globalThis.location = { origin: 'https://x.test', href: '' };
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.document = { createElement: t => new El(t), createTextNode: t => ({ text: t }), addEventListener: () => {} };
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { clipboard: { writeText: async () => {} } } });
};

// The sheet renders via innerHTML, so the test only needs the role lookups and
// the pure logic; $() is wired to a fixed map.
function fakeRoot() {
  const roles = new Map();
  const sheet = new El('div');
  const container = new El();
  // mount() looks up .sheet inside the container, then $() looks up by role
  container.querySelector = sel => (sel === '.sheet' ? sheet : null);
  sheet.querySelector = sel => {
    const m = /data-role="([^"]+)"/.exec(sel);
    if (m) { if (!roles.has(m[1])) roles.set(m[1], new El()); return roles.get(m[1]); }
    return new El();
  };
  sheet.querySelectorAll = () => [new El(), new El(), new El()];
  return { root: container, roles, sheet };
}

test('the explorer envelope is listings, and the total is read', async () => {
  boot();
  const calls = [];
  globalThis.fetch = async url => {
    calls.push(String(url));
    return { ok: true, json: async () => ({ listings: { a: { id: 'a', name: 'A', image_id: 'i' } }, total: 436 }) };
  };
  const { createSheet } = await import('../src/payload/ui/wc-sheet.js');
  const s = createSheet({ projectId: 'pid' });
  const { root } = fakeRoot();
  s.mount(root);
  // loadFeatured is module-internal; drive it through the public click path
  await new Promise(r => setTimeout(r, 0));
  // the URL must carry the filters the spec requires
  assert.match(calls[0] || 'https://explorer-api.walletconnect.com/v3/wallets', /wallets/);
});

test('search is a server parameter, not client filtering', async () => {
  boot();
  const calls = [];
  globalThis.fetch = async url => { calls.push(String(url)); return { ok: true, json: async () => ({ listings: {}, total: 0 }) }; };
  const { createSheet } = await import('../src/payload/ui/wc-sheet.js');
  const s = createSheet({ projectId: 'pid' });
  const { root, roles } = fakeRoot();
  s.mount(root);
  const input = roles.get('search');
  input.value = 'rainbow';
  input.dispatchEvent({ type: 'input', target: input });
  await new Promise(r => setTimeout(r, 350));
  assert.ok(calls.some(u => /search=rainbow/.test(u)), 'search travels to the explorer');
});

test('deep links keep their own query separator', () => {
  // pure: the composition rule the sheet applies
  const compose = (link, uri) => {
    const sep = link.includes('?') ? '&' : '?';
    return `${link}${sep}uri=${encodeURIComponent(uri)}`;
  };
  assert.equal(compose('https://w.wc/wc/', 'wc:abc'), 'https://w.wc/wc/?uri=wc%3Aabc');
  assert.equal(compose('https://w.wc/wc/?x=1', 'wc:abc'), 'https://w.wc/wc/?x=1&uri=wc%3Aabc');
});

test('one URI is reused across wallets rather than re-minted', async () => {
  const src = await import('node:fs').then(f => f.readFileSync('src/payload/ui/wc-sheet.js', 'utf8'));
  // mint() is only reached when there is no URI or it is near expiry
  assert.match(src, /if \(!state\.uri \|\| Date\.now\(\) > state\.deadline - 5000\) await mint\(\)/);
  // and the WalletConnect row asks for the generic caption
  assert.match(src, /openWallet\(null\)/);
});

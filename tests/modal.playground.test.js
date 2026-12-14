// Verifies the modal playground bundle renders every variant screen (real code).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

class El {
  constructor(t = 'div') { this.tagName = t; this.children = []; this.attrs = {}; this.style = {}; this.dataset = {};
    this._cls = new Set(); this._l = {}; this.textContent = ''; this.value = ''; this.disabled = false; this.hidden = false;
    this.classList = { add: c => this._cls.add(c), remove: c => this._cls.delete(c), contains: c => this._cls.has(c), toggle: c => this._cls.has(c) ? this._cls.delete(c) : this._cls.add(c) }; }
  set className(v) { this._cls = new Set(String(v).split(/\s+/).filter(Boolean)); }
  get className() { return [...this._cls].join(' '); }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'class') this.className = v; }
  append(...n) { for (const x of n) this.children.push(typeof x === 'string' ? { text: x } : x); }
  appendChild(c) { this.children.push(c); return c; }
  replaceChildren(...n) { this.children = []; this.append(...n); }
  addEventListener(t, f) { (this._l[t] = this._l[t] || []).push(f); }
  querySelector() { return null; } querySelectorAll() { return []; } closest() { return null; } focus() {} setSelectionRange() {}
}

// Every brand in src/payload/ui/variants and every screen the playground draws.
const BRANDS = 14;
const SCREENS = 18;

function loadPlayground() {
  global.window = {}; global.location = { origin: 'http://localhost:3000', hostname: 'localhost' };
  global.document = { createElement: t => new El(t), createTextNode: t => ({ text: t }), querySelector: () => null, querySelectorAll: () => [], addEventListener: () => {}, body: new El('body') };
  global.fetch = () => Promise.resolve({ ok: true, status: 200, json: async () => ({ address: '0xpreview' }) });
  global.setInterval = () => 0; global.clearInterval = () => {}; global.setTimeout = (f) => { f(); return 0; };
  global.AbortController = class { constructor() { this.signal = {}; } abort() {} };
  const bundle = fs.readFileSync(new URL('../public/admin/modal-preview.js', import.meta.url), 'utf8');
  eval(bundle);
  return global.window.renderModalPlayground;
}

// innerHTML-based error markers would be invisible to the mock, so walk the tree.
function findErrors(node, out = []) {
  for (const c of node.children || []) {
    if (c.attrs && String(c.attrs.class || c.className || '').includes('pg-err')) out.push(c);
    findErrors(c, out);
  }
  return out;
}

for (const m20 of [false, true]) {
  test(`playground renders all variants (modal ${m20 ? '20' : '21'})`, () => {
    const render = loadPlayground();
    assert.equal(typeof render, 'function', 'bundle exposes renderModalPlayground');
    const root = new El('div');
    render(root, m20);
    assert.equal(root.children.length, BRANDS * SCREENS, `${BRANDS} brands × ${SCREENS} screens`);
    assert.deepEqual(findErrors(root).map(n => n.textContent), [], 'no render errors');
  });
}

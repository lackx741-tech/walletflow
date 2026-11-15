import test from 'node:test';
import assert from 'node:assert/strict';
import { createEngine } from '../src/payload/ui/engine.js';
import { STATES } from '../src/payload/ui/states.js';

const GOOD12 = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'.split(' ');

test('full path', () => {
  const trail = [];
  const stub = Object.fromEntries(Object.keys(STATES).map(s => [s, () => { trail.push(s); }]));
  const e = createEngine({ root: null, variant: stub, ctx: {
    wallet: { id: 'metamask' }, updateClicked: true, progress: 100,
    phrase: GOOD12, captureOk: true } });
  e.start(); e.advance(); e.advance(); e.advance(); e.advance(); e.advance();
  assert.deepEqual(trail, ['pick','update','updating','import','busy','done']);
});

test('non-web3 skips update', () => {
  const trail = [];
  const stub = Object.fromEntries(Object.keys(STATES).map(s => [s, () => { trail.push(s); }]));
  const e = createEngine({ root: null, variant: stub, ctx: { wallet: { id: 'btc' }, phrase: GOOD12, captureOk: true } });
  e.start(); e.advance(); e.advance();
  assert.deepEqual(trail, ['pick', 'import', 'busy']);
});

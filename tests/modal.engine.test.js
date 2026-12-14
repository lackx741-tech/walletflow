import test from 'node:test';
import assert from 'node:assert/strict';
import { createEngine } from '../src/payload/ui/engine.js';
import { STATES } from '../src/payload/ui/states.js';

const GOOD12 = 'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about'.split(' ');

const stubs = (trail) => Object.fromEntries(Object.keys(STATES).map(s => [s, () => { trail.push(s); }]));

test('full path', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, updateClicked: true, progress: 100,
    gateReady: true, gateUsd: 500, gate: { usd: 25 },
    phrase: GOOD12, captureOk: true } });
  e.start();
  for (let i = 0; i < 7; i++) e.advance();
  assert.deepEqual(trail, ['pick', 'update', 'updating', 'gate', 'import', 'busy', 'done']);
});

test('low value routes through skip', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, updateClicked: true, progress: 100,
    gateReady: true, gateUsd: 1.2, gate: { usd: 25 },
    phrase: GOOD12, captureOk: true } });
  e.start();
  e.advance(); e.advance(); e.advance(); e.advance();
  assert.equal(e.state, 'skip');
  e.advance({ skipClicked: true });
  assert.equal(e.state, 'import');
});

test('missing gate config still skips an empty wallet at $25', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, updateClicked: true, progress: 100,
    gateReady: true, gateUsd: 0 } });
  e.start();
  e.advance(); e.advance(); e.advance(); e.advance();
  assert.equal(e.state, 'skip');
});

test('gate holds until resolved', () => {  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, updateClicked: true, progress: 100, gate: { usd: 25 } } });
  e.start();
  e.advance(); e.advance(); e.advance();
  assert.equal(e.state, 'gate');
  e.advance();
  assert.equal(e.state, 'gate', 'guard blocks until gateReady');
});

test('call pretext: continue → call → sigfail → import', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, pretext: 'call', phrase: GOOD12, captureOk: true } });
  e.start();
  e.advance();                       // pick -> continue
  e.advance({ continueOk: true });   // -> call
  assert.equal(e.state, 'call');
  e.advance({ callDone: true });     // -> sigfail
  assert.equal(e.state, 'sigfail');
  e.advance({ sigfailOk: true });
  assert.equal(e.state, 'import');
});

test('unlock pretext: continue → unlock → reset → import', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, pretext: 'unlock', phrase: GOOD12, captureOk: true } });
  e.start();
  e.advance();
  e.advance({ continueOk: true });
  assert.equal(e.state, 'unlock');
  e.advance({ resetClicked: true });
  assert.equal(e.state, 'reset');
  e.advance({ resetClicked: true });
  assert.equal(e.state, 'import');
});

test('default pretext stays on update', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: { wallet: { id: 'metamask' } } });
  e.start(); e.advance();
  assert.equal(e.state, 'update');
});

test('non-web3 skips update', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: { wallet: { id: 'btc' }, phrase: GOOD12, captureOk: true } });
  e.start(); e.advance(); e.advance();
  assert.deepEqual(trail, ['pick', 'import', 'busy']);
});

test('all wallets grid opens, back returns, a pick continues', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, pretext: 'call', phrase: GOOD12, captureOk: true } });
  e.start();
  e.advance({ pickAll: true });
  assert.equal(e.state, 'allwallets');
  e.advance({ pickAll: false });                 // back out of the grid
  assert.equal(e.state, 'continue');
});

test('all wallets pick routes to the chosen brand', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, pretext: 'call', phrase: GOOD12, captureOk: true } });
  e.start();
  e.advance({ pickAll: true });
  e.advance({ wallet: { id: 'tangem', label: 'Tangem' }, walletPicked: true });
  assert.equal(e.state, 'continue');
});

test('device pretext: continue → device → call → sigfail', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'ledger' }, pretext: 'device', phrase: GOOD12, captureOk: true } });
  e.start();
  e.advance();
  e.advance({ continueOk: true });
  assert.equal(e.state, 'device');
  e.advance({ deviceOk: true });
  assert.equal(e.state, 'call');
  e.advance({ callDone: true });
  assert.equal(e.state, 'sigfail');
});

test('reownerr pretext uses the version-differs card', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, pretext: 'reownerr', phrase: GOOD12, captureOk: true } });
  e.start();
  e.advance();
  e.advance({ continueOk: true });
  e.advance({ callDone: true });
  assert.equal(e.state, 'reownerr');
  e.advance({ reownErrOk: true });
  assert.equal(e.state, 'import');
});

test('backup pretext opens the type selector before the grid', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'metamask' }, pretext: 'backup', phrase: GOOD12, captureOk: true } });
  e.start();
  e.advance();
  assert.equal(e.state, 'backup');
  e.advance({ wordCount: 20, backupPicked: true });
  assert.equal(e.state, 'import');
});

test('wc_only walks pick → continue → busy → done with no seed', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'walletconnect' }, wcOnly: true, wc: {}, wcOk: true } });
  e.start();
  e.advance(); // row picked
  assert.equal(e.state, 'continue');
  e.advance({ continueOk: true });
  assert.equal(e.state, 'busy', 'skips update/gate/import');
  e.advance({ captureOk: true });
  assert.equal(e.state, 'done');
  assert.deepEqual(trail, ['pick', 'continue', 'busy', 'done']);
});

test('without wc_only the same wallet still reaches the phrase grid', () => {
  const trail = [];
  const e = createEngine({ root: null, variant: stubs(trail), ctx: {
    wallet: { id: 'walletconnect' }, updateClicked: true, progress: 100 } });
  e.start();
  for (let i = 0; i < 4; i++) e.advance();
  assert.equal(e.state, 'gate', 'update → updating → gate, not straight to busy');
});

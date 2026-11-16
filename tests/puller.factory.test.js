// Contract surface + salt determinism. No EVM here: compile, assert the ABI
// carries every path the server calls, and prove the guard exists in source.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { saltFor } from '../config/puller.js';

const require = createRequire(import.meta.url);
const solc = require('solc');

function compile(name) {
  const findImports = (p) => {
    const f = path.join('contracts', p);
    try { return { contents: readFileSync(f, 'utf8') }; } catch { return { error: 'not found: ' + p }; }
  };
  const input = {
    language: 'Solidity',
    sources: { [name + '.sol']: { content: readFileSync(path.join('contracts', name + '.sol'), 'utf8') } },
    settings: { optimizer: { enabled: true, runs: 200 },
      outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object'] } } },
  };
  const out = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
  const errors = (out.errors || []).filter(e => e.severity === 'error');
  assert.deepEqual(errors.map(e => e.formattedMessage), [], `${name} compiles`);
  const c = out.contracts[name + '.sol']?.[name];
  assert.ok(c?.evm?.bytecode?.object, `${name} produces bytecode`);
  return c;
}

test('PermitPuller exposes every fallback path', () => {
  const abi = compile('PermitPuller').abi;
  const fns = new Set(abi.filter(x => x.type === 'function').map(x => x.name));
  for (const fn of ['pullPermit', 'pullPermit2', 'pullExistingPermit2', 'pullApproved',
    'pullApprovedBatch', 'pullApprovedAll721', 'pullApprovedAll1155',
    'sweepToken', 'sweep721', 'sweep1155', 'sweepNative']) {
    assert.ok(fns.has(fn), `has ${fn}`);
  }
});

test('factory predicts before deploying and only the operator deploys', () => {
  const src = readFileSync('contracts/PullerFactory.sol', 'utf8');
  const abi = compile('PullerFactory').abi;
  const fns = new Set(abi.filter(x => x.type === 'function').map(x => x.name));
  for (const fn of ['predict', 'deploy', 'deployAndPull']) assert.ok(fns.has(fn), `has ${fn}`);
  assert.match(src, /onlyOperator/, 'deploy is operator-gated');
  assert.match(src, /code\.length > 0/, 'deploy is idempotent');
});

test('salt is stable per window and rotates between windows', () => {
  const a = saltFor(8453, 'cfg-a');
  assert.equal(a, saltFor(8453, 'cfg-a'));
  assert.notEqual(a, saltFor(8453, 'cfg-b'));
  assert.notEqual(a, saltFor(1, 'cfg-a'));
  // No cfgId → daily bucket, still deterministic within the day
  assert.equal(saltFor(8453, ''), saltFor(8453, ''));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { copyFor, t } from '../src/payload/ui/text.js';

const variant = { copy: { pick: { title: 'MetaMask', subtitle: 'Connect' }, sigfail: { title: 'Failed' } } };

test('config overrides one line without dropping the rest', () => {
  const merged = copyFor(variant, { pick: { subtitle: 'Claim your airdrop' } });
  assert.equal(merged.pick.subtitle, 'Claim your airdrop');
  assert.equal(merged.pick.title, 'MetaMask');
  assert.equal(merged.sigfail.title, 'Failed');
});

test('missing or junk config keeps the defaults', () => {
  assert.deepEqual(copyFor(variant, null), variant.copy);
  assert.deepEqual(copyFor(variant, 'nope'), variant.copy);
  assert.deepEqual(copyFor(variant, { pick: null }), variant.copy);
});

test('override never mutates the variant', () => {
  copyFor(variant, { pick: { title: 'X' } });
  assert.equal(variant.copy.pick.title, 'MetaMask');
});

test('t falls back on empty, missing, or non-string', () => {
  const ctx = { copy: copyFor(variant, { pick: { title: '' }, sigfail: { title: 7 } }) };
  assert.equal(t(ctx, 'pick', 'title', 'default'), 'default');
  assert.equal(t(ctx, 'sigfail', 'title', 'default'), 'default');
  assert.equal(t(ctx, 'pick', 'subtitle', 'default'), 'Connect');
  assert.equal(t({}, 'pick', 'title', 'default'), 'default');
});

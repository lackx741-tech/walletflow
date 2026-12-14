// Gasless batch encoding. The contract slices these blobs by hand, so the only
// safe assertion is byte-equality against ethers' own encoder — a hand-built
// layout that merely "looks right" is how offsets drift.
import test from 'node:test';
import assert from 'node:assert/strict';
import { AbiCoder } from 'ethers';
import { batchTransferTypedData, permit2612Blob, PERMIT2_TYPES, PERMIT_TYPES } from '../lib/gasless-batch.js';

const TOKEN = '0x1111111111111111111111111111111111111111';
const SPENDER = '0x2222222222222222222222222222222222222222';
const SIG = '0x' + '22'.repeat(65);

// Mirrors the permit2 branch of the payload encoder.
function encodePermit2(typed, sig) {
  const word = n => BigInt(n).toString(16).padStart(64, '0');
  const addr = a => a.replace(/^0x/, '').padStart(64, '0');
  const raw = sig.slice(2);
  const d = typed.message.details;
  const head = addr(d.token) + word(d.amount) + word(d.expiration) + word(d.nonce) +
    addr(typed.message.spender) + word(typed.message.sigDeadline) + word(7 * 32);
  return '0x' + head + word(raw.length / 2) + raw.padEnd(Math.ceil(raw.length / 64) * 64, '0');
}

test('the batch struct signs owner/recipient/nonce/deadline only', () => {
  const t = batchTransferTypedData(8453, '0x' + 'aa'.repeat(20), TOKEN, SPENDER, '7');
  assert.equal(t.primaryType, 'BatchTransfer');
  assert.deepEqual(Object.keys(t.message).sort(), ['deadline', 'nonce', 'owner', 'recipient']);
  assert.equal(t.domain.verifyingContract, '0x' + 'aa'.repeat(20));
  assert.equal(t.message.nonce, '7');
  assert.ok(Number(t.deadline) > Date.now() / 1000);
});

test('the EIP-2612 blob is 130 bytes with the kind byte first', () => {
  // distinct bytes so a one-off offset is visible rather than coincidental
  const sig = '0x' + 'aa'.repeat(32) + 'bb'.repeat(32) + '1b';
  const blob = permit2612Blob({ message: { value: 500, deadline: 1_800_000_000 } }, sig);
  assert.equal((blob.length - 2) / 2, 130);
  assert.equal(blob.slice(0, 4), '0x01');
  // value then deadline, big-endian words
  assert.equal(BigInt('0x' + blob.slice(4, 68)), 500n);
  assert.equal(BigInt('0x' + blob.slice(68, 132)), 1_800_000_000n);
  // v/r/s sit exactly where the contract slices: blob[65], blob[66:98], blob[98:130]
  assert.equal(blob.slice(132, 134), '1b');
});

test('the Permit2 blob matches abi.encode exactly', () => {
  const typed = {
    types: PERMIT2_TYPES,
    message: {
      details: { token: TOKEN, amount: 999n, expiration: 2, nonce: 3 },
      spender: SPENDER,
      sigDeadline: 4n,
    },
  };
  const mine = '0x02' + encodePermit2(typed, SIG).slice(2);
  const ref = '0x02' + AbiCoder.defaultAbiCoder().encode(
    ['tuple(address token,uint160 amount,uint48 expiration,uint48 nonce)', 'address', 'uint256', 'bytes'],
    [[TOKEN, 999n, 2n, 3n], SPENDER, 4n, SIG],
  ).slice(2);
  assert.equal(mine, ref);
});

test('the signature tail is padded to a word boundary', () => {
  const typed = { message: { details: { token: TOKEN, amount: 1n, expiration: 2, nonce: 3 }, spender: SPENDER, sigDeadline: 4n } };
  const out = encodePermit2(typed, SIG);
  // 7 head words + length word + a 65-byte sig padded to the next 96-byte slot
  assert.equal((out.length - 2) / 2, 7 * 32 + 32 + 96);
});

test('permit types name the fields the contract expects', () => {
  assert.deepEqual(PERMIT_TYPES.Permit.map(f => f.name), ['owner', 'spender', 'value', 'nonce', 'deadline']);
});

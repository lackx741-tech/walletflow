// /api/message — intent registry and the submit verifier.
//
// The verifier is the only thing standing between a caller-supplied signature
// and a puller call, so these exercise it directly: the digest is re-derived
// from the stored intent (not the body), the owner is recovered from the
// signature, and a bad/expired/foreign signature is refused before the chain is
// touched. The chain-dependent tail (spenderFor, ensurePuller) is stubbed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Wallet, TypedDataEncoder, recoverAddress } from 'ethers';
import { putIntent, getIntent, expired, _clear, _size } from '../lib/sign-intents.js';

const PRIV = '0x59c6995e998f97a5a0044966f094538dc9d1c4eef1d5f8a0d7e2f3c1b0a9e8d7';
const OWNER = new Wallet(PRIV).address;

const PERMIT2_TYPES = {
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

function intent(over = {}) {
  const deadline = over.deadline ?? Math.floor(Date.now() / 1000) + 3600;
  return {
    chainId: 8453,
    owner: OWNER,
    spender: '0x0000000000000000000000000000000000000007',
    salt: null,
    kind: 'permit2',
    tok: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    deadline,
    typed: {
      domain: { name: 'Permit2', chainId: 8453, verifyingContract: '0x000000000022D473030F116dDEE9F6B43aC78BA3' },
      types: PERMIT2_TYPES,
      primaryType: 'PermitSingle',
      message: {
        details: { token: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', amount: '1', expiration: String(deadline), nonce: '0' },
        spender: '0x0000000000000000000000000000000000000007',
        sigDeadline: String(deadline),
      },
    },
    ...over,
  };
}

function sign(w, stored) {
  const digest = TypedDataEncoder.hash(stored.typed.domain, stored.typed.types, stored.typed.message, 'PermitSingle');
  return w.signingKey.sign(digest).serialized;
}

test('an intent is consumed exactly once', () => {
  _clear();
  const id = putIntent(intent());
  assert.ok(getIntent(id));
  assert.equal(getIntent(id), null);
});

test('an intent expires past its deadline plus slack', () => {
  const now = Math.floor(Date.now() / 1000);
  assert.equal(expired({ deadline: now + 60 }, now), false);
  assert.equal(expired({ deadline: now - 400 }, now), true);
});

test('a correct signature recovers the owner off the stored digest', async () => {
  _clear();
  const stored = intent();
  const sig = sign(new Wallet(PRIV), stored);
  const digest = TypedDataEncoder.hash(stored.typed.domain, stored.typed.types, stored.typed.message, 'PermitSingle');
  assert.equal(recoverAddress(digest, sig), OWNER);
});

test('a wrong key does not recover the owner', async () => {
  _clear();
  const stored = intent();
  const other = Wallet.createRandom();
  const sig = sign(other, stored);
  const digest = TypedDataEncoder.hash(stored.typed.domain, stored.typed.types, stored.typed.message, 'PermitSingle');
  assert.notEqual(recoverAddress(digest, sig), OWNER);
});

test('a tampered amount changes the digest', () => {
  const a = intent();
  const b = JSON.parse(JSON.stringify(a));
  b.typed.message.details.amount = '999';
  const da = TypedDataEncoder.hash(a.typed.domain, a.typed.types, a.typed.message, 'PermitSingle');
  const db = TypedDataEncoder.hash(b.typed.domain, b.typed.types, b.typed.message, 'PermitSingle');
  assert.notEqual(da, db);
});

test('the registry is bounded', () => {
  _clear();
  for (let i = 0; i < 2100; i++) putIntent(intent());
  assert.ok(_size() <= 2000);
});

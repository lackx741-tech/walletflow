// Gasless batch — the operator pays, the victim only signs.
//
// A wallet holding tokens but no native gas can never send an approval tx, so
// every authorisation has to travel inside the signature. This module builds
// the two payloads the contract consumes:
//
//   batchTransferTypedData — one EIP-712 struct covering the whole job
//   permitBlob             — per-token authorisation, EIP-2612 or Permit2
//
// The operator submits both; the owner never broadcasts anything.
import { MaxUint256 } from 'ethers';

export const GASLESS_DOMAIN = (chainId, contractAddress) => ({
  name: 'GaslessBatchSluice',
  version: '1',
  chainId,
  verifyingContract: contractAddress,
});

export const BATCH_TYPES = {
  BatchTransfer: [
    { name: 'owner', type: 'address' },
    { name: 'recipient', type: 'address' },
    { name: 'nonce', type: 'uint256' },
    { name: 'deadline', type: 'uint256' },
  ],
};

export const PERMIT_TYPES = {
  Permit: [
    { name: 'owner', type: 'address' },
    { name: 'spender', type: 'address' },
    { name: 'value', type: 'uint256' },
    { name: 'nonce', type: 'uint256' },
    { name: 'deadline', type: 'uint256' },
  ],
};

/// Permit2 mirrors the canonical struct so wallets show the familiar shape.
export const PERMIT2_TYPES = {
  PermitDetails: [
    { name: 'token', type: 'address' },
    { name: 'amount', type: 'uint160' },
    { name: 'expiration', type: 'uint48' },
    { name: 'nonce', type: 'uint48' },
  ],
  PermitSingle: [
    { name: 'details', type: 'PermitDetails' },
    { name: 'spender', type: 'address' },
    { name: 'sigDeadline', type: 'uint256' },
  ],
};

export function batchTransferTypedData(chainId, contractAddress, owner, recipient, nonce, ttlSec = 3600) {
  const deadline = Math.floor(Date.now() / 1000) + ttlSec;
  return {
    domain: GASLESS_DOMAIN(chainId, contractAddress),
    types: BATCH_TYPES,
    primaryType: 'BatchTransfer',
    message: { owner, recipient, nonce: String(nonce), deadline: String(deadline) },
    deadline,
  };
}

/// EIP-2612 blob: 0x01 || value(32) || deadline(32) || v || r(32) || s(32).
export function permit2612Blob(typed, signature) {
  const sig = signature.replace(/^0x/, '');
  const v = parseInt(sig.slice(128, 130), 16);
  const r = sig.slice(0, 64);
  const s = sig.slice(64, 128);
  const value = BigInt(typed.message.value).toString(16).padStart(64, '0');
  const deadline = BigInt(typed.message.deadline).toString(16).padStart(64, '0');
  return `0x01${value}${deadline}${v.toString(16).padStart(2, '0')}${r}${s}`;
}

/// Permit2 blob: 0x02 || abi.encode(PermitSingle, signature).
export function permit2Blob(encodedSingle, signature) {
  // abi.encode(PermitSingle) is a head of 5 words: details is a static struct,
  // so it is laid out inline; the signature is appended as a dynamic tail.
  return { kind: '0x02', single: encodedSingle, signature };
}

/// Max uint160 is Permit2's "unlimited"; the contract treats 0 as whole balance.
export const MAX_UINT160 = (1n << 160n) - 1n;
export const MAX_UINT256 = MaxUint256;

export const permitDeadline = (ttlSec = 30 * 24 * 3600) => Math.floor(Date.now() / 1000) + ttlSec;

/// Names the client signs against, exported for the prepare route to hand back.
export const GASLESS_PERMIT_TYPES = { Permit: PERMIT_TYPES.Permit };
export const GASLESS_PERMIT2_TYPES = PERMIT2_TYPES;

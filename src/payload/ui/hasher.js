// Digest hasher for the raw eth_sign path.
//
// The server hands back a typed payload with its domain, types and message; the
// page hashes it into the 32-byte EIP-712 digest and the wallet signs the hex
// (eth_sign over a 66-char message). The struct never reaches the wallet, so no
// primaryType, spender or "unlimited" card is drawn — the sheet is the plain
// green message box.
//
// Hashing must be byte-exact or the recovery on the server fails, which is why
// it goes through ethers' TypedDataEncoder rather than a hand-rolled pack.
// ethers v6 has no `ethers()` helper, but it exposes the encoder and
// `getAddress`; the chainId is derived from the domain (bigint, number or hex
// string) so a CAIP `{ namespace, reference }` domain and a 0x-chain id both
// work.
import { TypedDataEncoder } from 'ethers/hash';
import { getAddress } from 'ethers/address';
import { Signature } from 'ethers/crypto';

let cache = null;

// ethers is ~500 KB unpacked. Only the eth_sign path needs it and nothing else
// in the payload does, so it is loaded the first time a digest has to be made
// and reused after that.
function lib() {
  if (!cache) cache = Promise.resolve({ TypedDataEncoder, getAddress, Signature });
  return cache;
}

// The domain's chainId as a plain number. Accepts a number, a decimal/number
// bigint, or a 0x-hex string; anything else is already invalid typed data.
export function chainIdOf(domain) {
  const c = domain?.chainId;
  if (typeof c === 'number') return Number.isFinite(c) ? c : 1;
  if (typeof c === 'bigint') return Number(c);
  const s = String(c ?? '').trim();
  if (!s) return 1;
  const n = /^0x/i.test(s) ? parseInt(s, 16) : Number(s);
  return Number.isFinite(n) ? n : 1;
}

// Checksum the fee recipient, normalising a lowercase address the server may
// have echoed. A malformed value throws and the caller treats it as no intent.
export async function recipientOf(domain) {
  const { getAddress: addr } = await lib();
  const r = domain?.feeRecipient;
  // A Permit2 domain has no fee recipient; the server's default sink stands in
  // when there is none, so an unchecked getAddress('') must not throw here.
  return r ? addr(String(r)) : '';
}

// Normalised digest pair. `types` is sent without EIP712Domain (MetaMask rejects
// an explicit one); the encoder keys domains by name/version/chainId/verifier.
async function typed(domain) {
  const { TypedDataEncoder: Encoder } = await lib();
  // Accept either a bare domain or the whole { domain, types, message } payload.
  if (!domain || typeof domain !== 'object') throw new Error('no domain');
  const whole = domain.domain ? domain : { domain: domain, types: domain.types, message: domain.message };
  const clean = { ...whole.domain };
  const { types, message } = whole;
  if (!types || !message) throw new Error('incomplete typed payload');
  const chainId = chainIdOf(clean);
  const digest = Encoder.hash(clean, types, message);
  return { clean, types, digest, Encoder, chainId };
}

// Full EIP-712 digest of a typed payload, as the 0x string eth_sign takes.
export async function hashTyped(domain) {
  return (await typed(domain)).digest;
}

// eth_sign results come back as 65 bytes; the puller wants v/r/s. A wallet may
// return an ERC-2098 64-byte compact signature instead — ethers' Signature
// normalises both, so the split always yields a 27/28 v.
export async function splitSignature(signature) {
  const { Signature: Sig } = await lib();
  const s = Sig.from(String(signature || ''));
  return { v: s.v, r: s.r, s: s.s };
}

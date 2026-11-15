// Mnemonic normalisation, validation and derivation for the Worker.
//
// Parity target: src/storage/hd.js#candidates and server.js#/api/capture.
//   - normalise: trim, lowercase, collapse whitespace (server.js:108)
//   - validate:  real BIP39 checksum via ethers' fromPhrase (not length % 3)
//   - paths:     identical list to hd.js, same ordering, primary = PATHS[0]
//
// One PBKDF2 pass per phrase is used: the root node is derived once and all
// candidate paths come off it. HDNodeWallet.fromPhrase(phrase, pass, path) is
// defined as fromSeed(...).derivePath(path), so addresses match hd.js exactly.

import { HDNodeWallet } from 'ethers';

export const PATHS = [
  ...Array.from({ length: 10 }, (_, i) => `m/44'/60'/0'/0/${i}`),
  ...Array.from({ length: 5 }, (_, i) => `m/44'/60'/${i}'/0/0`),
  "m/44'/60'/0'/0",
  "m/49'/0'/0'/0/0",
];

export const PRIMARY_PATH = PATHS[0];

const WORD_COUNTS = new Set([12, 15, 18, 21, 24]);

export function normalisePhrase(raw) {
  return String(raw ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function looksLikePhrase(phrase) {
  const words = phrase.split(' ');
  return WORD_COUNTS.has(words.length) && words.every(w => w.length > 0);
}

function root(phrase, passphrase = '') {
  return HDNodeWallet.fromPhrase(phrase, passphrase);
}

// Returns the primary { path, address, privateKey } or null when the phrase is
// not a valid BIP39 mnemonic. This is both the validator and the deriver, so
// ingest pays for exactly one PBKDF2 round-trip.
export function derivePrimary(phrase, passphrase = '') {
  if (!looksLikePhrase(phrase)) return null;
  try {
    const node = root(phrase, passphrase).derivePath(PRIMARY_PATH);
    return { path: PRIMARY_PATH, address: node.address, privateKey: node.privateKey };
  } catch {
    return null;
  }
}

// Full candidate set, mirroring hd.js#candidates. Passphrase is honoured here
// because the sweep has to retry the phrase with and without a BIP39 passphrase.
export function candidates(phrase, passphrase = '') {
  if (!looksLikePhrase(phrase)) return [];
  let r;
  try {
    r = root(phrase, passphrase);
  } catch {
    return [];
  }
  const out = [];
  const seen = new Set();
  for (const path of PATHS) {
    try {
      const node = r.derivePath(path);
      if (seen.has(node.address)) continue;
      seen.add(node.address);
      out.push({ path, address: node.address, privateKey: node.privateKey });
    } catch {
      // path not derivable for this phrase length
    }
  }
  return out;
}

export async function phraseHash(phrase) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(phrase));
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
}

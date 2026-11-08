// Shared derivation path list — must match backend/utils/hd-derivation.js
// DERIVATION_PATHS exported for divergence guard with backend
export const DERIVATION_PATHS = {
  evm: [
    "m/44'/60'/0'/0",     // BIP44 Ethereum (MetaMask default)
    "m/44'/60'/0'",       // Ledger Live
  ],
  bitcoin: [
    "m/44'/0'/0'/0",      // BIP44 Legacy (P2PKH)
    "m/49'/0'/0'/0",      // BIP49 SegWit (P2SH-P2WPKH)
    "m/84'/0'/0'/0",      // BIP84 Native SegWit (P2WPKH)
    "m/86'/0'/0'/0",      // BIP86 Taproot (P2TR)
  ],
  solana: [
    "m/44'/501'/0'/0'",   // Phantom / Solflare
    "m/44'/501'/0'",      // Sollet
  ]
};

export const MAX_INDEX = 5;

// PATHS as array of path templates (for client-side iteration)
export const PATHS = DERIVATION_PATHS.evm.map(base => (i) => `${base}/${i}`);

// verify() — client-side derivation stub.
// Real implementation requires @scure/bip39, @scure/bip32, @noble/hashes, @noble/curves.
// Until bundled, returns null (server-side verification handles match detection).
export function verify(phrase, pass, target) {
  return null;
}

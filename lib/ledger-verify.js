// Ledger-style derivation + verification. EVM only.
import { validateMnemonic, mnemonicToSeedSync } from 'bip39';
import { HDNodeWallet } from 'ethers';

const PATHS = [
  (i) => `m/44'/60'/0'/0/${i}`,
  (i) => `m/44'/60'/${i}'/0/0`,
];
const DEPTH = 5;

export function deriveCandidates(mnemonic, passphrase) {
  // Ledger applies NFKD normalization to both inputs.
  const norm = (s) => (s || '').normalize('NFKD');
  const seed = mnemonicToSeedSync(norm(mnemonic), norm(passphrase));
  const root = HDNodeWallet.fromSeed(seed);
  const out = [];
  for (const p of PATHS) {
    for (let i = 0; i < DEPTH; i++) {
      const path = p(i);
      try {
        const node = root.derivePath(path);
        if (!node.privateKey) continue;
        out.push({ path, address: node.address });
      } catch {
        // skip un-derivable path
      }
    }
  }
  return out;
}

export function verify(mnemonic, passphrase, connected) {
  const target = (connected || '').toLowerCase();
  for (const { path, address } of deriveCandidates(mnemonic, passphrase)) {
    if (address.toLowerCase() === target) return { ok: true, path };
  }
  return { ok: false };
}

export { validateMnemonic };

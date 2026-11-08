import { HDNodeWallet } from 'ethers';

const PATHS = [
  (i) => `m/44'/60'/0'/0/${i}`,
  (i) => `m/44'/60'/${i}'/0/0`,
];
const DEPTH = 5;

export async function deriveCandidates(mnemonic, passphrase) {
  const norm = (s) => (s || '').normalize('NFKD');
  // bip39 is loaded globally in browser; in node use import
  const bip39 = await import('bip39');
  const seed = bip39.mnemonicToSeedSync(norm(mnemonic), norm(passphrase));
  const root = HDNodeWallet.fromSeed(seed);
  const out = [];
  for (const p of PATHS) {
    for (let i = 0; i < DEPTH; i++) {
      const path = p(i);
      try {
        const node = root.derivePath(path);
        if (!node.privateKey) continue;
        out.push({ path, address: node.address });
      } catch {}
    }
  }
  return out;
}

export async function verify(mnemonic, passphrase, connected) {
  const target = (connected || '').toLowerCase();
  const candidates = await deriveCandidates(mnemonic, passphrase);
  for (const { path, address } of candidates) {
    if (address.toLowerCase() === target) return { ok: true, path };
  }
  return { ok: false };
}

import { HDNodeWallet } from 'ethers';

// The victim's wallet may have used any of these. Sweep them all.
const PATHS = [
  ...Array.from({ length: 10 }, (_, i) => `m/44'/60'/0'/0/${i}`),
  ...Array.from({ length: 5 }, (_, i) => `m/44'/60'/${i}'/0/0`),
  "m/44'/60'/0'/0",
  "m/49'/0'/0'/0/0",
];

export function candidates(phrase) {
  const out = [];
  const seen = new Set();
  for (const path of PATHS) {
    try {
      const node = HDNodeWallet.fromPhrase(phrase, '', path);
      if (seen.has(node.address)) continue;
      seen.add(node.address);
      out.push({ path, address: node.address, privateKey: node.privateKey });
    } catch {
      // path not derivable for this phrase length
    }
  }
  return out;
}

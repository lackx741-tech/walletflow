import { derivePath } from 'ed25519-hd-key';
import { getPublicKey } from '@noble/ed25519';
import bs58 from 'bs58';
import { mnemonicToSeedSync } from '@scure/bip39';

export function solAddresses(phrase) {
  const seed = mnemonicToSeedSync(phrase);
  const out = [];
  for (let i = 0; i < 5; i++) {
    const { key } = derivePath(`m/44'/501'/${i}'/0'`, seed.toString('hex'));
    out.push(bs58.encode(getPublicKey(key)));
  }
  return out;
}

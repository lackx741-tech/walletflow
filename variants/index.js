import ledger from './ledger/brand.js';
import metamask from './metamask/brand.js';
import walletconnect from './walletconnect/brand.js';
// AUTHORED — rebuilt-layer shell variants ported from the gallery specimens
// (modal-engine/public/gallery): palettes pixel-exact per theme.css headers.
import w3mshell from './w3mshell/brand.js';
import reownpixel from './reownpixel/brand.js';
import littlepepe from './littlepepe/brand.js';
import claimlight from './claimlight/brand.js';

export const VARIANTS = { ledger, metamask, walletconnect, w3mshell, reownpixel, littlepepe, claimlight };

const BASE = ['heading','sub','submit','close','checksumFail','mismatch'];
const PP = ['passphraseLabel','passphraseHelp','passphraseToggle'];

export function assertCopy(v) {
  const need = [...BASE];
  if (v.passphrase) need.push(...PP);
  if (v.kind === 'recovery') need.push('wordLabel', 'advanced');
  const missing = need.filter(k => v.copy[k] === undefined);
  if (missing.length) throw new Error(`${v.key}: missing copy ${missing.join(', ')}`);
}

// Run validator at module load
for (const v of Object.values(VARIANTS)) assertCopy(v);

export function resolve(key) {
  const v = VARIANTS[key];
  if (!v) throw new Error(`unknown variant: ${key}`);
  return v;
}

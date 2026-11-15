import { Wallet } from 'ethers';
import { candidates } from '../src/storage/hd.js';

const phrase = 'test test test test test test test test test test test junk';
const cands = candidates(phrase);
console.log('candidates:', cands.length);
const w = Wallet.fromPhrase(phrase);
console.log('default addr:', w.address);
const found = cands.some(c => c.address === w.address);
if (!found) { console.error('default path not in candidates'); process.exit(1); }
console.log('PASS: hd candidates include default address');

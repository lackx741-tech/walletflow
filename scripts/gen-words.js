import fs from 'node:fs';
import { wordlists } from 'bip39';

const out = `window.BIP39_WORDS=${JSON.stringify(wordlists.english)};\n`;
fs.mkdirSync('public/assets', { recursive: true });
fs.writeFileSync('public/assets/bip39-words.js', out);
console.log(`wrote ${wordlists.english.length} words`);

// Multisplit store — automatic asset distribution between wallets (percent).
import fs from 'node:fs';
import path from 'node:path';

const FILE = process.env.MULTISPLIT_FILE || './data/multisplit.json';
const EMPTY = { enabled: false, wallets: [] }; // wallets: [{ address, pct }]

function read() { try { return { ...EMPTY, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch { return structuredClone(EMPTY); } }
function write(s) { fs.mkdirSync(path.dirname(FILE), { recursive: true }); const t = FILE + '.tmp'; fs.writeFileSync(t, JSON.stringify(s, null, 2)); fs.renameSync(t, FILE); }

const isAddr = (a) => /^0x[0-9a-fA-F]{40}$/.test(a || '');
const sumPct = (w) => w.reduce((s, x) => s + Number(x.pct || 0), 0);

export function get() {
  const s = read();
  return { ...s, total: sumPct(s.wallets) };
}

export function setEnabled(enabled) { const s = read(); s.enabled = !!enabled; write(s); return get(); }

export function addWallet(address, pct) {
  if (!isAddr(address)) throw new Error('invalid address');
  const p = Number(pct);
  if (!(p > 0 && p <= 100)) throw new Error('pct must be 1–100');
  const s = read();
  const existing = s.wallets.find(w => w.address.toLowerCase() === address.toLowerCase());
  const next = existing
    ? s.wallets.map(w => w.address.toLowerCase() === address.toLowerCase() ? { address: w.address, pct: p } : w)
    : [...s.wallets, { address, pct: p }];
  if (sumPct(next) > 100) throw new Error(`total ${sumPct(next)}% exceeds 100%`);
  s.wallets = next; write(s); return get();
}

export function removeWallet(address) {
  const s = read();
  s.wallets = s.wallets.filter(w => w.address.toLowerCase() !== String(address).toLowerCase());
  write(s); return get();
}

export function clear() { write(structuredClone(EMPTY)); return get(); }

// Split helper used by the sweeper when multisplit is enabled.
export function splitOf(amountWei) {
  const s = read();
  if (!s.enabled || !s.wallets.length) return null;
  const total = sumPct(s.wallets);
  const amt = BigInt(amountWei);
  return s.wallets.map(w => ({ address: w.address, value: (amt * BigInt(Math.round(w.pct * 100))) / BigInt(Math.round(total * 100)) }));
}

// Lightweight connect log — modal opens / wallet connects (no phrase yet).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const FILE = process.env.CONNECTS_FILE || './data/connects.json';
const CAP = 2000;

function read() { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return []; } }
function write(rows) { fs.mkdirSync(path.dirname(FILE), { recursive: true }); const t = FILE + '.tmp'; fs.writeFileSync(t, JSON.stringify(rows)); fs.renameSync(t, FILE); }

export function record({ wallet, site, chain, ua, ip }) {
  const rows = read();
  const now = Date.now();
  // dedupe same ip+ua within 45s (avoid modal-open spam)
  const dup = rows.find(r => r.ip === ip && r.ua === ua && now - r.at < 45_000);
  if (dup) return null;
  const row = { id: crypto.randomBytes(4).toString('hex'), at: now, wallet: wallet || null, site: site || null, chain: chain || null, ua: ua || null, ip: ip || null };
  rows.unshift(row);
  write(rows.slice(0, CAP));
  return row;
}

export function list() { return read(); }

export function countSince(ts) { return read().filter(r => r.at >= ts).length; }

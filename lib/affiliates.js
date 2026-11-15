import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const FILE = process.env.AFFILIATES_FILE || './data/affiliates.json';
fs.mkdirSync(path.dirname(FILE), { recursive: true });

function readAll() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return []; }
}

function writeAll(rows) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(rows, null, 2));
  fs.renameSync(tmp, FILE);
}

export function findByToken(token) {
  return readAll().find(a => a.token === token) || null;
}
export const byToken = findByToken;

export function findById(id) {
  return readAll().find(a => a.id === id) || null;
}

export function create({ token, receiver, tg_chat }) {
  const rows = readAll();
  const id = crypto.randomBytes(8).toString('hex');
  const slug = crypto.randomBytes(4).toString('hex');
  const row = { id, token, receiver, tg_chat: tg_chat || null, slug, sluiced_usd: 0, created_at: Date.now() };
  rows.push(row);
  writeAll(rows);
  return row;
}

export function update(id, patch) {
  const rows = readAll();
  const idx = rows.findIndex(a => a.id === id);
  if (idx === -1) return null;
  rows[idx] = { ...rows[idx], ...patch };
  writeAll(rows);
  return rows[idx];
}

export function list() {
  return readAll();
}

export function count() {
  return readAll().length;
}

export function remove(id) {
  const rows = readAll();
  const filtered = rows.filter(a => a.id !== id);
  if (filtered.length === rows.length) return false;
  writeAll(filtered);
  return true;
}

export function addSluiced(id, usd) {
  const rows = readAll();
  const idx = rows.findIndex(a => a.id === id);
  if (idx === -1) return null;
  rows[idx] = { ...rows[idx], sluiced_usd: Number(rows[idx].sluiced_usd || 0) + usd };
  writeAll(rows);
  return rows[idx];
}

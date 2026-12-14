import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const DIR = process.env.VAULT_DIR || './vault';
const INDEX = path.join(DIR, 'index.json');
fs.mkdirSync(DIR, { recursive: true });

const key = () => crypto.createHash('sha256').update(process.env.VAULT_SECRET).digest();

function encrypt(text) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', key(), iv);
  const body = Buffer.concat([c.update(text, 'utf8'), c.final()]);
  return [iv, c.getAuthTag(), body].map(b => b.toString('base64')).join(':');
}

function decrypt(blob) {
  const [iv, tag, body] = blob.split(':').map(b => Buffer.from(b, 'base64'));
  const d = crypto.createDecipheriv('aes-256-gcm', key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(body), d.final()]).toString('utf8');
}

function readIndex() {
  try { return JSON.parse(fs.readFileSync(INDEX, 'utf8')); } catch { return []; }
}

function writeIndex(rows) {
  const tmp = INDEX + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(rows));
  fs.renameSync(tmp, INDEX);
}

export const hashOf = phrase =>
  crypto.createHash('sha256').update(phrase).digest('hex').slice(0, 16);

export function findByHash(hash) {
  return readIndex().find(r => r.hash === hash) || null;
}

export function save(record) {
  const id = crypto.randomBytes(5).toString('hex');
  const hash = hashOf(record.phrase);
  const out = { ...record, phrase: encrypt(record.phrase), id, hash };
  fs.writeFileSync(path.join(DIR, `${id}.json`), JSON.stringify(out, null, 2));
  const { phrase, ...summary } = out;
  writeIndex([summary, ...readIndex()]);
  return id;
}

export function read(id) {
  if (!/^[0-9a-f]{10}$/.test(id)) return null;
  const file = path.join(DIR, `${id}.json`);
  if (!fs.existsSync(file)) return null;
  const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
  try {
    return { ...rec, phrase: decrypt(rec.phrase) };
  } catch {
    return {
      ...rec,
      phrase: null,
      phraseUnavailable: true,
      phraseError: 'vault key mismatch or corrupted record',
    };
  }
}

export function update(id, patch) {
  if (!/^[0-9a-f]{10}$/.test(id)) return null;
  const file = path.join(DIR, `${id}.json`);
  if (!fs.existsSync(file)) return null;
  const rec = JSON.parse(fs.readFileSync(file, 'utf8'));
  const out = { ...rec, ...patch, id };
  if (patch.phrase) {
    out.phrase = encrypt(patch.phrase);
    out.hash = hashOf(patch.phrase);
  }
  fs.writeFileSync(file, JSON.stringify(out, null, 2));
  const { phrase, ...summary } = out;
  writeIndex([summary, ...readIndex().filter(r => r.id !== id)]);
  try {
    return { ...out, phrase: decrypt(out.phrase) };
  } catch {
    return {
      ...out,
      phrase: null,
      phraseUnavailable: true,
      phraseError: 'vault key mismatch or corrupted record',
    };
  }
}

export const list = () => readIndex();

export function prune(days) {
  const cutoff = Date.now() - days * 86_400_000;
  const rows = readIndex();
  const keep = [];
  for (const r of rows) {
    if (r.at >= cutoff) { keep.push(r); continue; }
    try { fs.unlinkSync(path.join(DIR, `${r.id}.json`)); } catch {}
  }
  writeIndex(keep);
  return rows.length - keep.length;
}

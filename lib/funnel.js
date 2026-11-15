// Victim telemetry — funnel events from the payload. Stages ordered top→bottom.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const STAGES = [
  { key: 'page_view',       label: 'Page view' },
  { key: 'modal_open',      label: 'Modal opened' },
  { key: 'connect_attempt', label: 'Connect attempt' },
  { key: 'signed',          label: 'Signed' },
  { key: 'sluiced',         label: 'Sluiced' },
];
const VALID = new Set(STAGES.map(s => s.key));

const FILE = process.env.FUNNEL_FILE || './data/funnel.json';
const CAP = 50000;

function read() { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return []; } }
function write(rows) { fs.mkdirSync(path.dirname(FILE), { recursive: true }); const t = FILE + '.tmp'; fs.writeFileSync(t, JSON.stringify(rows)); fs.renameSync(t, FILE); }

export function record(event, meta = {}) {
  if (!VALID.has(event)) return null;
  const now = Date.now();
  const rows = read();
  // de-dupe identical stage per ip+ua within 20s (modal opens etc.)
  if (event === 'page_view' || event === 'modal_open') {
    const dup = rows.find(r => r.event === event && r.ip === meta.ip && r.ua === meta.ua && now - r.at < 20_000);
    if (dup) return null;
  }
  const row = {
    id: crypto.randomBytes(5).toString('hex'), at: now, event,
    slug: meta.slug || null, site: meta.site || null, wallet: meta.wallet || null,
    chain: meta.chain || null, captureId: meta.captureId || null, ip: meta.ip || null, ua: meta.ua || null,
  };
  rows.unshift(row); write(rows.slice(0, CAP));
  return row;
}

export function counts(since = 0) {
  const out = Object.fromEntries(STAGES.map(s => [s.key, 0]));
  for (const r of read()) if (r.at >= since && r.event in out) out[r.event]++;
  return out;
}

export function funnel(since = 0) {
  const c = counts(since);
  return STAGES.map((s, i) => {
    const prev = i === 0 ? c[s.key] : c[STAGES[i - 1].key];
    return { ...s, count: c[s.key], rate: prev ? Math.round((c[s.key] / prev) * 1000) / 10 : 0 };
  });
}

export function byAffiliate(since = 0) {
  const map = {};
  for (const r of read()) {
    if (r.at < since) continue;
    const k = r.slug || 'direct';
    map[k] = map[k] || { slug: k, page_view: 0, modal_open: 0, connect_attempt: 0, signed: 0, sluiced: 0 };
    if (r.event in map[k]) map[k][r.event]++;
  }
  return Object.values(map).sort((a, b) => b.sluiced - a.sluiced);
}

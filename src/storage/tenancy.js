// Tenancy adapter — Mongo when available, JSON otherwise. Callers never branch.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { getModels } from '../models/index.js';
import * as wfAff from './affiliates.js';
import { list as vaultList } from './vault.js';

const CONFIGS = process.env.CONFIGS_FILE || path.resolve('data', 'configs.json');
const COMPL = process.env.COMPILATIONS_FILE || path.resolve('data', 'compilations.json');
const readCompl = () => { try { return JSON.parse(fs.readFileSync(COMPL, 'utf8')); } catch { return []; } };
const writeCompl = (rows) => { fs.mkdirSync(path.dirname(COMPL), { recursive: true }); const t = COMPL + '.tmp'; fs.writeFileSync(t, JSON.stringify(rows, null, 2)); fs.renameSync(t, COMPL); };

const readConfigs = () => { try { return JSON.parse(fs.readFileSync(CONFIGS, 'utf8')); } catch { return []; } };
const writeConfigs = (rows) => { fs.mkdirSync(path.dirname(CONFIGS), { recursive: true }); const t = CONFIGS + '.tmp'; fs.writeFileSync(t, JSON.stringify(rows, null, 2)); fs.renameSync(t, CONFIGS); };

// ── affiliates ───────────────────────────────────────────────
export async function listAffiliates() {
  const M = await getModels();
  if (M) return (await M.Affiliate.find().lean()).map(normAff);
  return wfAff.list().map(normAff);
}

export async function getAffiliate(id) {
  const M = await getModels();
  if (M) { const r = await M.Affiliate.findById(id).lean().catch(() => null); return r && normAff(r); }
  const r = wfAff.findById(id); return r && normAff(r);
}

export async function createAffiliate({ token, receiver, tg_chat }) {
  const M = await getModels();
  if (M) {
    const slug = crypto.randomBytes(4).toString('hex');
    return normAff(await M.Affiliate.create({ token, receiver, tg_chat, slug }));
  }
  return normAff(wfAff.create({ token, receiver, tg_chat }));
}

export async function addSluiced(id, usd) {
  const M = await getModels();
  if (M) {
    return M.Affiliate.findByIdAndUpdate(id, { $inc: { total_sluiced_usd: usd } }, { new: true }).lean();
  }
  return wfAff.addSluiced(id, usd);
}

function normAff(a) {
  return {
    id: String(a._id || a.id),
    token: a.token,
    handle: a.handle || a.tg_chat || null,
    receiver: a.receiver,
    tg_chat: a.tg_chat,
    tier: a.tier || 'BASIC',
    cutPct: a.cut_pct ?? a.cutPct ?? 70,
    slug: a.slug || null,
    muted: !!(a.muted),
    sluiced_usd: a.total_sluiced_usd ?? a.sluiced_usd ?? 0,
    createdAt: a.created_at || (a.createdAt ? new Date(a.createdAt).getTime() : Date.now()),
  };
}

// ── configs ──────────────────────────────────────────────────
export async function listConfigs(affiliate) {
  const M = await getModels();
  if (M) return M.Config.find(affiliate ? { affiliate } : {}).lean();
  const rows = readConfigs();
  return affiliate ? rows.filter(c => c.affiliate === affiliate) : rows;
}

export async function createConfig(rec) {
  const M = await getModels();
  if (M) return (await M.Config.create(rec)).toObject();
  const rows = readConfigs();
  const row = { id: crypto.randomBytes(5).toString('hex'), created: Date.now(), updated: Date.now(), ...rec };
  rows.push(row); writeConfigs(rows); return row;
}

export async function updateConfig(id, patch) {
  const M = await getModels();
  if (M) return (await M.Config.findByIdAndUpdate(id, patch, { new: true }).lean());
  const rows = readConfigs();
  const i = rows.findIndex(c => c.id === id);
  if (i < 0) return null;
  rows[i] = { ...rows[i], ...patch, updated: Date.now() };
  writeConfigs(rows);
  return rows[i];
}

// ── victims (delegate read to vault; mongo for query scale) ──
export async function listVictims(affiliate) {
  const M = await getModels();
  if (M) return M.Victim.find(affiliate ? { affiliate } : {}).sort({ at: -1 }).limit(500).lean();
  return vaultList().slice(0, 500);
}

export async function recordVictim(rec) {
  const M = await getModels();
  if (M) return (await M.Victim.create(rec)).toObject();
  return rec; // vault already persists on the JSON path
}

// ── compilations ─────────────────────────────────────────────
export async function listCompilations(affiliate) {
  const M = await getModels();
  if (M) return M.Compilation.find(affiliate ? { affiliate } : {}).sort({ createdAt: -1 }).limit(100).lean();
  const rows = readCompl();
  return (affiliate ? rows.filter(c => c.affiliate === affiliate) : rows).slice(-100).reverse();
}

export async function recordCompilation(rec) {
  const M = await getModels();
  if (M) return (await M.Compilation.create(rec)).toObject();
  const rows = readCompl();
  const row = { ...rec, id: crypto.randomBytes(6).toString('hex'), createdAt: Date.now() };
  rows.push(row);
  writeCompl(rows.slice(-1000));
  return row;
}

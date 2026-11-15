// Observability API — read-only telemetry over the payload's own stores.
//
// Mounted at /admin/api/obs behind the same guard as the rest of /admin/api.
// Endpoints:
//   GET /admin/api/obs/health    source files, row counts, parse state
//   GET /admin/api/obs/summary   counts + stage rates
//   GET /admin/api/obs/events    normalised, allowlisted rows
//
// Query: since (ms or ISO), limit (max 20000), site, slug, event
//
// Reads funnel.json + connects.json only. Never imports the vault, never returns
// mnemonics, passphrases, addresses or captureId.

import { Router } from "express";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { merge, summarize, ALLOWED, STAGES } from "../obs/normalize.js";

const r = Router();

// Anchor relative data paths on the project root, not process.cwd(), so the
// route behaves identically whether the app is started from walletflow/ or
// anywhere else.
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const resolveData = (p) => (path.isAbsolute(p) ? p : path.resolve(ROOT, p));

const funnelFile = () => resolveData(process.env.FUNNEL_FILE || "./data/funnel.json");
const connectsFile = () => resolveData(process.env.CONNECTS_FILE || "./data/connects.json");

async function readJson(file) {
  const abs = file;
  try {
    const stat = await fs.stat(abs);
    const data = JSON.parse(await fs.readFile(abs, "utf8"));
    return {
      file: abs,
      ok: true,
      rows: Array.isArray(data) ? data.length : 0,
      bytes: stat.size,
      mtime: stat.mtimeMs,
      error: null,
      data: Array.isArray(data) ? data : [],
    };
  } catch (e) {
    return {
      file: abs,
      ok: false,
      rows: 0,
      bytes: 0,
      mtime: 0,
      error: e.code || e.message,
      data: [],
    };
  }
}

async function load() {
  const [f, c] = await Promise.all([readJson(funnelFile()), readJson(connectsFile())]);
  return {
    funnel: f.data,
    connects: c.data,
    sources: [
      { name: "funnel", file: f.file, ok: f.ok, rows: f.rows, mtime: f.mtime, error: f.error },
      { name: "connects", file: c.file, ok: c.ok, rows: c.rows, mtime: c.mtime, error: c.error },
    ],
  };
}

const qint = (v, d) => {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : d;
};

const qts = (v) => {
  if (!v) return 0;
  const n = Number(v);
  if (Number.isFinite(n) && n > 0) return n;
  const p = Date.parse(String(v));
  return Number.isFinite(p) ? p : 0;
};

const noStore = (res) => res.set("cache-control", "no-store, max-age=0");

r.get("/health", async (_req, res) => {
  const { sources } = await load();
  noStore(res);
  res.json({
    ok: sources.every((s) => s.ok),
    generatedAt: Date.now(),
    sources,
  });
});

r.get("/summary", async (req, res) => {
  const { funnel, connects, sources } = await load();
  const items = merge({ funnel, connects }, { since: qts(req.query.since) });
  noStore(res);
  res.json({ generatedAt: Date.now(), ...summarize(items), sources });
});

r.get("/events", async (req, res) => {
  const { funnel, connects, sources } = await load();
  const items = merge({ funnel, connects }, {
    since: qts(req.query.since),
    limit: qint(req.query.limit, 5000),
    site: String(req.query.site || ""),
    slug: String(req.query.slug || ""),
    event: String(req.query.event || ""),
  });
  noStore(res);
  res.json({
    generatedAt: Date.now(),
    ...summarize(items),
    items,
    sources,
    allowed: ALLOWED,
    definedStages: STAGES,
  });
});

export default r;

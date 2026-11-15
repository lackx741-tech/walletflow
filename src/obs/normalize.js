// Pure normalisation for the observability endpoint.
//
// Reads the two telemetry stores the payload already writes (funnel.json,
// connects.json) and emits one canonical event shape. No I/O, no express,
// no imports from the specimen storage layer — so it is unit-testable on its own.
//
// Secret material is excluded structurally: `captureId` is dropped here, and the
// allowlist below has no code path to vault.json, mnemonics, passphrases or
// addresses.

export const STAGES = [
  { key: "page_view", label: "Page view" },
  { key: "modal_open", label: "Modal opened" },
  { key: "connect_attempt", label: "Connect attempt" },
  { key: "signed", label: "Signed" },
  { key: "sluiced", label: "Sluiced" },
];

export const ALLOWED = ["kind", "event", "ts", "site", "chain", "slug", "wallet", "ip", "ua"];

const str = (v, n) => {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s ? s.slice(0, n) : null;
};

const stamp = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function fromFunnel(rows) {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((r) => ({
      kind: "funnel",
      event: str(r && r.event, 32),
      ts: stamp(r && r.at),
      site: str(r && r.site, 140),
      chain: str(r && r.chain, 24),
      slug: str(r && r.slug, 60),
      wallet: str(r && r.wallet, 40),
      ip: str(r && r.ip, 64),
      ua: str(r && r.ua, 200),
    }))
    .filter((i) => i.event && i.ts);
}

export function fromConnects(rows) {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((r) => ({
      kind: "connect",
      event: "connect",
      ts: stamp(r && r.at),
      site: str(r && r.site, 140),
      chain: str(r && r.chain, 24),
      slug: null,
      wallet: str(r && r.wallet, 60),
      ip: str(r && r.ip, 64),
      ua: str(r && r.ua, 200),
    }))
    .filter((i) => i.ts);
}

export function project(item) {
  const out = {};
  if (!item) return out;
  for (const k of ALLOWED) {
    if (item[k] !== undefined && item[k] !== null) out[k] = item[k];
  }
  return out;
}

export function merge({ funnel, connects } = {}, opts = {}) {
  const since = Number(opts.since) || 0;
  const limit = Math.max(1, Math.min(Number(opts.limit) || 5000, 20000));
  const site = String(opts.site || "").toLowerCase();
  const slug = String(opts.slug || "");
  const event = String(opts.event || "");

  const items = [...fromFunnel(funnel), ...fromConnects(connects)]
    .filter((i) => i.ts >= since)
    .filter((i) => !site || String(i.site || "").toLowerCase().includes(site))
    .filter((i) => !slug || i.slug === slug)
    .filter((i) => !event || i.event === event)
    .sort((a, b) => b.ts - a.ts);

  return items.slice(0, limit).map(project);
}

export function summarize(items) {
  const counts = Object.fromEntries(STAGES.map((s) => [s.key, 0]));
  counts.connect = 0;

  for (const i of items || []) {
    if (counts[i.event] !== undefined) counts[i.event]++;
    if (i.event === "connect") counts.connect++;
  }

  const rate = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);

  const stages = STAGES.map((s, idx) => ({
    ...s,
    count: counts[s.key],
    rate: idx === 0 ? 100 : rate(counts[s.key], counts[STAGES[idx - 1].key]),
  }));

  return { counts, stages, total: (items || []).length };
}

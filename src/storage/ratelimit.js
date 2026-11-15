const hits = new Map();

export function limit(ip, max = 12, windowMs = 60_000) {
  const now = Date.now();
  const rec = hits.get(ip) || { n: 0, reset: now + windowMs };
  if (now > rec.reset) { rec.n = 0; rec.reset = now + windowMs; }
  rec.n += 1;
  hits.set(ip, rec);
  return rec.n <= max;
}

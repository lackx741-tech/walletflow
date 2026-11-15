// Shared HTTP helpers for the wf-capture Worker.
//
// Contract parity with the Express backend:
//   - CORS allowed headers: server.js:44 -> content-type, x-access-key
//   - access key check:     src/middleware/access-key.js (comma list, constant-time compare)
//   - client IP:            cf-connecting-ip (Workers) with x-forwarded-for fallback
//
// Nothing here touches D1 or ethers; pure request/response plumbing.

export const ALLOWED_HEADERS = 'content-type, x-access-key';
export const ALLOWED_METHODS = 'GET, POST, OPTIONS';

export function corsHeaders(origin) {
  return {
    'access-control-allow-origin': origin || '*',
    'access-control-allow-headers': ALLOWED_HEADERS,
    'access-control-allow-methods': ALLOWED_METHODS,
    'access-control-max-age': '86400',
    vary: 'origin',
  };
}

export function preflight(origin) {
  return new Response(null, { status: 204, headers: corsHeaders(origin) });
}

export function json(body, status = 200, origin = null) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      ...corsHeaders(origin),
    },
  });
}

export function clientIp(req) {
  const direct = req.headers.get('cf-connecting-ip');
  if (direct) return direct.trim().slice(0, 64);
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim().slice(0, 64);
  return '';
}

function bytes(s) {
  return new TextEncoder().encode(s);
}

// Constant-time string comparison. Length is allowed to leak, as in the
// Express middleware, which also short-circuits on length mismatch.
export function timingSafeEqualStr(a, b) {
  const x = bytes(a);
  const y = bytes(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export function accessKeys(env) {
  return String(env.ACCESS_KEYS || '')
    .split(',')
    .map(k => k.trim())
    .filter(Boolean);
}

// No keys configured => open (development only; documented in README).
export function authorised(req, env) {
  const keys = accessKeys(env);
  if (keys.length === 0) return true;
  const got = req.headers.get('x-access-key') || '';
  if (!got) return false;
  return keys.some(k => timingSafeEqualStr(k, got));
}

// Per-IP, per-minute counter in KV. Race-tolerant: worst case a burst gets a
// few extra requests through, which is the same failure mode as the Express
// in-memory limiter.
export async function rateLimited(env, ip, max) {
  if (!ip || !env.KV || max <= 0) return false;
  const bucket = Math.floor(Date.now() / 60000);
  const key = `rl:${ip}:${bucket}`;
  const prev = parseInt((await env.KV.get(key)) || '0', 10) || 0;
  const next = prev + 1;
  await env.KV.put(key, String(next), { expirationTtl: 120 });
  return next > max;
}

export function trunc(v, n) {
  if (v === undefined || v === null) return null;
  return String(v).slice(0, n);
}

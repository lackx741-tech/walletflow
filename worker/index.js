// Worker entrypoint. Exports BOTH handlers so one deployment owns the HTTP
// surface and the cron trigger. This is the fix for the original split, where
// wrangler main pointed at ingest.js (fetch only) while the cron expected a
// scheduled handler that lived in an undeployed sweep.js.
//
// Routes:
//   GET  /health                liveness + build info
//   POST /api/capture           capture ingest      (modal, main contract)
//   POST /ingest  | /           capture ingest      (extension + legacy clients)
//   POST /api/connect           connect telemetry
//   POST /api/beacon            funnel telemetry
//   OPTIONS *                   CORS preflight (must allow x-access-key)

import { handleCapture, handleEvent } from './ingest.js';
import { sweepBatch } from './sweep.js';
import { json, preflight } from './lib/http.js';

const CAPTURE_PATHS = new Set(['/', '/ingest', '/api/capture']);
const EVENT_PATHS = new Map([
  ['/api/connect', 'connect'],
  ['/api/beacon', 'beacon'],
]);

export default {
  async fetch(req, env) {
    const origin = req.headers.get('origin');

    // Preflight first: the modal sends x-access-key, which forces a preflight
    // on every capture. It must never be gated behind auth or path matching.
    if (req.method === 'OPTIONS') return preflight(origin);

    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (req.method === 'GET' && (path === '/' || path === '/health')) {
      return json(
        { ok: true, service: 'wf-capture', derive: String(env.DERIVE || 'sync'), ts: Date.now() },
        200,
        origin,
      );
    }

    if (req.method !== 'POST') {
      return json({ ok: false, error: 'method not allowed' }, 405, origin);
    }

    if (CAPTURE_PATHS.has(path)) return handleCapture(req, env, origin);

    const kind = EVENT_PATHS.get(path);
    if (kind) return handleEvent(req, env, origin, kind);

    return json({ ok: false, error: 'not found' }, 404, origin);
  },

  async scheduled(_event, env, ctx) {
    // waitUntil keeps the invocation alive for the whole batch.
    ctx.waitUntil(sweepBatch(env));
  },
};

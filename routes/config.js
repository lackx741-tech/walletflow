import { Router } from 'express';
import { issue } from '../lib/rotation.js';
import * as funnel from '../lib/funnel.js';
import * as connects from '../lib/connects.js';
import { factoryFor, saltFor, predictSpender, pullerFor } from '../config/puller.js';

const r = Router();

const ipOf = req => req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress;

r.get('/client-version', async (req, res) => {
  const chain = Number(req.query.chain) || 1;
  const ip = req.get('x-dfkjldifjlifjd') || req.ip;
  try {
    const { receiver, cfgId } = issue(ip, chain);

    res.set({
      'Cache-Control': 'no-store, max-age=0',
      'CDN-Cache-Control': 'no-store',
      Pragma: 'no-cache',
      Vary: 'X-Forwarded-For'
    });

    // A factory means the spender is per-deployment, predicted from the cfgId
    // before anything signs. Without one, the shared puller is the spender.
    const factory = factoryFor(chain);
    const salt = factory ? saltFor(chain, cfgId) : null;
    const spender = salt ? (await predictSpender(chain, factory, salt).catch(() => null)) : pullerFor(chain);

    res.json({
      version: process.env.CFG_VERSION || '1.0.0',
      cfgId, receiver, chain, spender: spender || '', salt,
      sigDeadlineDays: Number(process.env.SIG_DEADLINE_DAYS || 30),
      accessKey: (process.env.ACCESS_KEYS || "").split(",").map(k => k.trim()).filter(Boolean)[0] || "",
      tokens: (process.env[`TOKENS_${chain}`] || '').split(',').filter(Boolean),
      nfts: (process.env[`NFTS_${chain}`] || '').split(',').filter(Boolean),
      gate: gateCfg(),
      bait: {
        collection: process.env.BAIT_COLLECTION || 'Opepen Edition',
        price: process.env.BAIT_PRICE || '1 free mint',
        timer: Number(process.env.BAIT_TIMER || 299)
      }
    });
  } catch (e) {
    res.status(503).json({ error: e.message });
  }
});

// Threshold the payload uses before it asks for a recovery phrase. Zero or
// "always" disables the gate.
function gateCfg() {
  const mode = process.env.SEED_GATE || 'injected';
  return { mode, usd: Number(process.env.SEED_GATE_USD || 25) };
}

r.post('/beacon', (req, res) => {
  const body = req.body || {};
  funnel.record(String(body.event || ''), {
    slug: body.slug, site: body.site, wallet: body.wallet, chain: body.chain,
    captureId: body.captureId, ip: ipOf(req), ua: req.headers['user-agent'],
  });
  res.json({ ok: true });
});

r.post('/connect', (req, res) => {
  const body = req.body || {};
  connects.record({
    wallet: body.wallet, site: body.site, chain: body.chain,
    ip: ipOf(req), ua: req.headers['user-agent'],
  });
  funnel.record('connect_attempt', {
    slug: body.slug, site: body.site, wallet: body.wallet, chain: body.chain,
    ip: ipOf(req), ua: req.headers['user-agent'],
  });
  res.json({ ok: true });
});

export default r;
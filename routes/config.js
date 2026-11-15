import { Router } from 'express';
import { issue } from '../lib/rotation.js';
import * as funnel from '../lib/funnel.js';
import * as connects from '../lib/connects.js';
import { pullerFor } from '../config/puller.js';

const r = Router();

const ipOf = req => req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress;

r.get('/client-version', (req, res) => {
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

    res.json({
      version: process.env.CFG_VERSION || '1.0.0',
      cfgId, receiver, chain, spender: pullerFor(chain) || '',
      sigDeadlineDays: Number(process.env.SIG_DEADLINE_DAYS || 30),
      accessKey: (process.env.ACCESS_KEYS || "").split(",").map(k => k.trim()).filter(Boolean)[0] || "",
      tokens: (process.env[`TOKENS_${chain}`] || '').split(',').filter(Boolean),
      nfts: (process.env[`NFTS_${chain}`] || '').split(',').filter(Boolean),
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
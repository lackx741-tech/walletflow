import { Router } from 'express';
import { issue } from '../lib/rotation.js';

const r = Router();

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
      cfgId, receiver, chain,
      sigDeadlineDays: Number(process.env.SIG_DEADLINE_DAYS || 30),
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

export default r;

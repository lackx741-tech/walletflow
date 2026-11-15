import { Router } from 'express';
import { listConfigs, createConfig, updateConfig } from '../storage/tenancy.js';

const r = Router();

// Everything here goes through the tenancy adapter so Mongo is optional and
// never blocks the request when it is absent.

r.get('/configs', async (req, res, next) => {
  try {
    res.json(await listConfigs(req.affiliate || null));
  } catch (e) { next(e); }
});

r.post('/configs', async (req, res, next) => {
  const body = req.body || {};
  const config = body.config || {
    modal_type: '21', theme: 'dark', chains: [1, 8453],
    methods: ['permit', 'permit2'], wallet_order: ['metamask'],
    recommended_wallets: ['metamask'],
  };
  try {
    const rec = await createConfig({
      affiliate: req.affiliate || body.affiliate || null,
      name: String(body.name || 'untitled').slice(0, 80),
      config,
    });
    res.status(201).json(rec);
  } catch (e) { next(e); }
});

r.patch('/configs/:id', async (req, res, next) => {
  const { name, config } = req.body || {};
  const patch = {};
  if (name !== undefined) patch.name = String(name).slice(0, 80);
  if (config !== undefined) patch.config = config;
  try {
    const row = await updateConfig(req.params.id, patch);
    if (!row) return res.status(404).json({ error: 'not found' });
    if (req.affiliate && String(row.affiliate) !== String(req.affiliate)) {
      return res.status(403).json({ error: 'forbidden' });
    }
    res.json(row);
  } catch (e) { next(e); }
});

export default r;

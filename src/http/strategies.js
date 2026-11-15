// Strategy toggles + workbench draft. Both persist in data/settings.json.
import { Router } from 'express';
import * as presets from '../storage/presets.js';

const r = Router();

r.get('/strategies', (_req, res) => {
  const s = presets.get();
  res.json({ strategies: s.strategies, methods: presets.methods(), map: presets.STRATEGY_METHODS });
});

r.post('/strategies', (req, res) => {
  const { key, on } = req.body || {};
  if (!key) return res.status(400).json({ error: 'key required' });
  const strategies = presets.setStrategy(String(key), !!on);
  res.json({ strategies, methods: presets.methods() });
});

r.get('/draft', (_req, res) => res.json({ draft: presets.get().draft }));

r.post('/draft', (req, res) => res.json({ draft: presets.saveDraft(req.body?.draft) }));

export default r;

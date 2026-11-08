import { Router } from 'express';
import Config from '../models/Config.js';

const r = Router();

r.get('/configs', async (req, res) => {
  const configs = await Config.find({ affiliate: req.affiliate?.id }).lean();
  res.json(configs);
});

export default r;

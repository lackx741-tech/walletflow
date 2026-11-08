import { Router } from 'express';
import Compilation from '../models/Compilation.js';

const r = Router();

r.get('/files/:id.js', async (req, res) => {
  const rec = await Compilation.findOne({ _id: req.params.id, affiliate: req.affiliate?.id }).lean();
  if (!rec) return res.sendStatus(404);
  res.type('application/javascript')
     .set('ETag', `"${rec.sha256}"`)
     .set('Cache-Control', 'public, max-age=31536000, immutable')
     .send(rec.artifact);
});

export default r;

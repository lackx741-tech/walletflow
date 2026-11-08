import { env } from './env.js';

export function requireAdmin(req, res, next) {
  const sent = req.headers['x-admin-token'] || req.query.t;
  if (!sent || sent !== env('ADMIN_TOKEN')) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  next();
}

import { timingSafeEqual } from 'node:crypto';

const keys = (process.env.ACCESS_KEYS ?? '')
  .split(',').map(k => k.trim()).filter(Boolean).map(k => Buffer.from(k));

export function accessKey(req, res, next) {
  const got = Buffer.from(req.get('x-access-key') ?? '');
  const ok = got.length > 0 &&
    keys.some(k => k.length === got.length && timingSafeEqual(k, got));
  if (!ok) return res.sendStatus(401);
  next();
}

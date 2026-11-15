import crypto from 'node:crypto';
import { timingSafeEqual } from 'node:crypto';
import { env } from './env.js';

const sessions = new Map();

export function createSession(affiliate = null) {
  const id = crypto.randomBytes(32).toString('hex');
  sessions.set(id, { exp: Date.now() + 43200000, affiliate });
  return id;
}

export function affiliateOf(id) {
  const s = sessions.get(id);
  return s && s.exp >= Date.now() ? s.affiliate : null;
}

export function deleteSession(id) {
  sessions.delete(id);
}

export function isValidSession(id) {
  if (!id || !sessions.has(id)) return false;
  if (sessions.get(id).exp < Date.now()) { sessions.delete(id); return false; }
  return true;
}

export function sweepSessions() {
  const now = Date.now();
  for (const [id, s] of sessions) {
    if (s.exp < now) sessions.delete(id);
  }
}

export function checkAdminToken(sent) {
  const expected = env('ADMIN_TOKEN');
  return sent.length > 0 && sent.length === expected.length &&
    timingSafeEqual(Buffer.from(sent), Buffer.from(expected));
}

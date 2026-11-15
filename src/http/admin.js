import { Router } from 'express';
import path from 'node:path';
import { env } from '../storage/env.js';
import { createSession, deleteSession, isValidSession, sweepSessions, checkAdminToken } from '../storage/admin-session.js';
import { byToken } from '../storage/affiliates.js';

const r = Router();

r.post('/admin/login', (req, res) => {
  sweepSessions();
  const sent = String(req.body?.token ?? '');
  let affiliate = null;
  if (!checkAdminToken(sent)) {
    const a = byToken(sent);
    if (!a) return res.status(401).json({ error: 'unauthorized' });
    affiliate = a.id;
  }
  const id = createSession(affiliate);
  res.cookie('wf_admin', id, { httpOnly: true, sameSite: 'strict', secure: false, path: '/', maxAge: 43200000 });
  res.json({ ok: true, affiliate });
});

r.post('/admin/logout', (req, res) => {
  const id = req.cookies?.wf_admin;
  if (id) deleteSession(id);
  res.clearCookie('wf_admin', { path: '/' });
  res.json({ ok: true });
});

function requireSession(req, res, next) {
  sweepSessions();
  const t = req.query.t;
  if (t && t === env('ADMIN_TOKEN')) return next();
  const id = req.cookies?.wf_admin;
  if (isValidSession(id)) return next();
  if (req.path.startsWith('/api/') || req.originalUrl.includes('/api/')) return res.status(401).json({ error: 'unauthorized' });
  return res.redirect('/admin/login');
}

r.use('/admin', (req, res, next) => {
  if (req.path === '/login') return next();
  requireSession(req, res, next);
});

r.get('/admin/login', (_req, res) => res.sendFile(path.join(process.cwd(), 'public', 'admin', 'login.html')));
r.get('/admin', (_req, res) => res.sendFile(path.join(process.cwd(), 'public', 'admin', 'orchestrator.html')));
r.get('/admin/modals', (_req, res) => res.sendFile(path.join(process.cwd(), 'public', 'admin', 'modals.html')));

export default r;

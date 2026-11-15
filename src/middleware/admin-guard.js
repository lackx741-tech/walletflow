// Shared guard for everything under /admin/api.
// Extracted from the inline middleware in server.js so the observability router
// can mount behind the identical check without duplicating session logic.
//
// Accepts either ?t=<ADMIN_TOKEN> / x-admin-token, or a valid wf_admin session
// cookie. Sets req.affiliate for session callers.

import { sweepSessions, isValidSession, affiliateOf } from "../../lib/admin-session.js";

export function adminGuard(req, res, next) {
  sweepSessions();

  const token = req.query.t || req.headers["x-admin-token"];
  if (token && token === process.env.ADMIN_TOKEN) return next();

  const sid = req.cookies?.wf_admin;
  if (isValidSession(sid)) {
    req.affiliate = affiliateOf(sid);
    return next();
  }

  res.status(401).json({ error: "unauthorized" });
}

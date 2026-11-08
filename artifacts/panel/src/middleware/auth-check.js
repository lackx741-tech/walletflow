/**
 * MIDDLEWARE: auth-check — Session/JWT validation
 * STUB — Ensures all panel routes require authenticated affiliate.
 * Evidence: Credential-gated panel, no self-registration (file 09).
 */
const jwt = require("jsonwebtoken");
const JWT_SECRET = process.env.JWT_SECRET || "angel-panel-secret";

function authCheck(req, res, next) {
  if (req.path.startsWith("/auth")) return next();

  const token = req.headers.authorization?.replace("Bearer ", "")
    || req.cookies?.session_token;

  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.affiliate_id = decoded.affiliate_id;
    req.username = decoded.username;
    next();
  } catch(e) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

module.exports = { authCheck };

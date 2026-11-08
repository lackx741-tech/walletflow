/**
 * MIDDLEWARE: Error Handler — Sanitized error responses
 * CONFIRMED — Evidence: Drainer_Backend_Server_Code_Flow.md (line 565+).
 */
const SENSITIVE_PATTERNS = [
  /0x[a-fA-F0-9]{64}/g,
  /\b(\w+\s){11,23}\w+\b/g,
  /mongodb(\+srv)?:\/\/[^\s]+/g,
  /redis:\/\/[^\s]+/g,
  /Bearer\s+[^\s]+/g
];

function sanitize(str) {
  let clean = String(str);
  for (const pattern of SENSITIVE_PATTERNS) {
    clean = clean.replace(pattern, "[REDACTED]");
  }
  return clean;
}

function errorHandler(err, req, res, _next) {
  const sanitized = sanitize(err.message);
  console.error(`[ERROR] ${req.method} ${req.path}: ${sanitized}`);
  console.error(sanitize(err.stack || ""));

  res.status(err.status || 500).json({
    error: "Internal server error"
  });
}

module.exports = errorHandler;

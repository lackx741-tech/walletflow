// CryptoJS-compatible AES channel encryption. Zero deps.
// Matches CryptoJS.AES.encrypt(payload, passphrase).toString():
//   OpenSSL format: base64( "Salted__" | 8-byte salt | AES-256-CBC(PKCS7) )
//   Key+IV derived via EVP_BytesToKey (MD5, 1 iteration).
import crypto from 'node:crypto';

function evpBytesToKey(passphrase, salt, keyLen = 32, ivLen = 16) {
  const pass = Buffer.from(passphrase, 'utf8');
  const parts = [];
  let block = Buffer.alloc(0);
  let total = 0;
  while (total < keyLen + ivLen) {
    block = crypto.createHash('md5').update(Buffer.concat([block, pass, salt])).digest();
    parts.push(block);
    total += block.length;
  }
  const derived = Buffer.concat(parts);
  return { key: derived.subarray(0, keyLen), iv: derived.subarray(keyLen, keyLen + ivLen) };
}

export function encrypt(data, passphrase) {
  if (!passphrase) throw new Error('encryption: no passphrase');
  const plain = typeof data === 'string' ? data : JSON.stringify(data);
  const salt = crypto.randomBytes(8);
  const { key, iv } = evpBytesToKey(passphrase, salt);
  const c = crypto.createCipheriv('aes-256-cbc', key, iv);
  const ct = Buffer.concat([c.update(plain, 'utf8'), c.final()]);
  return Buffer.concat([Buffer.from('Salted__', 'utf8'), salt, ct]).toString('base64');
}

export function decrypt(ciphertext, passphrase) {
  if (!passphrase) throw new Error('encryption: no passphrase');
  const raw = Buffer.from(String(ciphertext), 'base64');
  if (raw.length < 16 || raw.subarray(0, 8).toString('utf8') !== 'Salted__') {
    throw new Error('encryption: missing salt header');
  }
  const salt = raw.subarray(8, 16);
  const ct = raw.subarray(16);
  const { key, iv } = evpBytesToKey(passphrase, salt);
  const d = crypto.createDecipheriv('aes-256-cbc', key, iv);
  return Buffer.concat([d.update(ct), d.final()]).toString('utf8');
}

// safe JSON wrapper used by the C2 channel
export function decryptJson(ciphertext, passphrase) {
  const t = decrypt(ciphertext, passphrase);
  try { return JSON.parse(t); } catch { return t; }
}

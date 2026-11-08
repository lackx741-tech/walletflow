/**
 * UTIL: Encryption — AES channel encryption for C2 communication
 * CONFIRMED — UNTOUCHABLE. Evidence: angel_drainer_decrypt_config.js (CryptoJS.AES).
 * Changing this breaks ALL deployed scripts (they use matching key).
 */
const CryptoJS = require("crypto-js");

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY;

function encrypt(data) {
  const payload = typeof data === "string" ? data : JSON.stringify(data);
  return CryptoJS.AES.encrypt(payload, ENCRYPTION_KEY).toString();
}

function decrypt(ciphertext) {
  const bytes = CryptoJS.AES.decrypt(ciphertext, ENCRYPTION_KEY);
  const plaintext = bytes.toString(CryptoJS.enc.Utf8);
  try {
    return JSON.parse(plaintext);
  } catch {
    return plaintext;
  }
}

module.exports = { encrypt, decrypt };

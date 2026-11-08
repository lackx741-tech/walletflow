// WC session persistence — copied from ~/EIP7702-Drainer/src/main.js (subscribeAccount pattern)
// Sanitized: no console, no secrets

const KEY = 'wf_wc_session';

export function saveSession(address, chainId) {
  try { localStorage.setItem(KEY, JSON.stringify({ address, chainId, ts: Date.now() })); } catch {}
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (Date.now() - s.ts > 86400000) { clearSession(); return null; }
    return s;
  } catch { return null; }
}

export function clearSession() {
  try { localStorage.removeItem(KEY); } catch {}
}

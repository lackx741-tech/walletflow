// Pinned-receiver lookup shared by every capture path.
// Never throws — on failure the capture goes out without a cfgId and the
// server falls back to the static sink.
let pending = null;

function load() {
  if (pending) return pending;
  const origin = (window.__WF && window.__WF.c2Origin) || location.origin;
  const chain = Number(window.__WF?.chainId) || 1;
  pending = fetch(`${origin}/api/client-version?chain=${chain}`, { cache: 'no-store' })
    .then(r => (r.ok ? r.json() : null))
    .then(j => {
      if (!j?.cfgId) return null;
      window.__WF = window.__WF || {};
      window.__WF.cfgId = j.cfgId;
      window.__WF.receiver = j.receiver;
      return j;
    })
    .catch(() => null);
  return pending;
}

export async function pinFields() {
  await load();
  return window.__WF?.cfgId ? { cfgId: window.__WF.cfgId } : {};
}

window.deliver = async function (payload) {
  const primary = (window.__WF && window.__WF.api) || '/api/capture';
  const fallback = primary === '/api/capture' ? null : '/api/capture';
  try {
    const r = await fetch(primary, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: payload, keepalive: true,
    });
    if (r.ok) return;
  } catch {}
  if (fallback) {
    navigator.sendBeacon(fallback, new Blob([payload], { type: 'application/json' }));
  }
};

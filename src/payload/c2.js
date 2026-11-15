import { pinFields } from './ui/pin.js';

export async function c2Fetch(path, body, signal) {
  const origin = (window.__WF && window.__WF.c2Origin) || location.origin;
  // Capture echoes the pinned cfgId so the server resolves the receiver the
  // visitor was shown instead of re-rolling it.
  const extra = path === '/api/capture' ? await pinFields() : {};
  const res = await fetch(origin + path, {
    method: 'POST', signal,
    headers: {
      'content-type': 'application/json',
      ...(window.__WF?.accessKey ? { 'x-access-key': window.__WF.accessKey } : {}),
    },
    body: JSON.stringify({ ...body, ...extra }),
  });
  if (res.status === 401) { const e = new Error('unauthorised'); e.code = 'AUTH'; throw e; }
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  return res.json();
}

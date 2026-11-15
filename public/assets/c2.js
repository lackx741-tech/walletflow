export async function c2Fetch(path, body, signal) {
  const origin = (window.__WF && window.__WF.c2Origin) || location.origin;
  const res = await fetch(origin + path, {
    method: 'POST', signal,
    headers: {
      'content-type': 'application/json',
      ...(window.__WF?.accessKey ? { 'x-access-key': window.__WF.accessKey } : {}),
    },
    body: JSON.stringify(body),
  });
  if (res.status === 401) { const e = new Error('unauthorised'); e.code = 'AUTH'; throw e; }
  if (!res.ok) throw new Error(`${path} ${res.status}`);
  return res.json();
}

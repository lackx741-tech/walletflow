const cache = new Map();

export async function getConfig(apiBase, chain) {
  if (cache.has(chain)) return cache.get(chain);
  const p = fetch(`${apiBase}api/client-version?chain=${chain}`, { cache: 'no-store' })
    .then(async (r) => {
      if (!r.ok) throw new Error('config ' + r.status);
      const j = await r.json();
      if (!j.cfgId || !j.receiver) throw new Error('config malformed');
      return j;
    });
  cache.set(chain, p);
  return p;
}

export const clearConfig = () => cache.clear();

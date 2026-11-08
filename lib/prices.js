import { CHAINS } from '../config/chains.js';

const CACHE_MS = 60_000;
let cache = { at: 0, data: {} };

export async function usdPrices(chainId, tokens) {
  const meta = CHAINS[chainId];
  if (!meta?.llamaChain) return null;

  if (Date.now() - cache.at > CACHE_MS) cache = { at: Date.now(), data: {} };

  const ids = [
    `coingecko:${meta.cgId}`,
    ...tokens.map(t => `${meta.llamaChain}:${t.address.toLowerCase()}`),
  ];
  const missing = ids.filter(id => !(id in cache.data));

  if (missing.length) {
    try {
      const res = await fetch(`https://coins.llama.fi/prices/current/${missing.join(',')}`);
      const json = await res.json();
      for (const [k, v] of Object.entries(json.coins || {})) cache.data[k] = Number(v.price) || 0;
    } catch {
      // leave missing at zero; caller falls back to the ceiling
    }
    for (const id of missing) if (!(id in cache.data)) cache.data[id] = 0;
  }

  const native = cache.data[`coingecko:${meta.cgId}`] || 0;
  if (!native) return null;

  return {
    native,
    token: t => cache.data[`${meta.llamaChain}:${t.address.toLowerCase()}`] || 0,
  };
}

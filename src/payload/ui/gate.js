// Value gate — do not spend the recovery-phrase ask on a wallet worth less than
// the signature flow costs. Mirrors the DaaS pattern: read the injected wallet,
// price the holdings, and only fall back to the seed screen when it is worth it.
//
// Runs only when an EIP-1193 provider exists. Without one (no extension) the
// answer is unknown, which resolves to "ask" rather than "skip".

import { TOKENS } from '../../../config/tokens.js';

const NATIVE_USD = { 1: 3000, 10: 3000, 56: 600, 137: 0.35, 8453: 3000, 42161: 3000, 43114: 22 };
const STABLE = /^(USDC|USDT|DAI|USDbC|BUSD|FDUSD|TUSD)$/i;
const WRAPPED = /^(WETH|WBNB|WMATIC|WPOL|WAVAX)$/i;
const UNIT_PRICE = { LINK: 15 };

// Configured addresses may arrive as bare strings; metadata comes from the
// shared token table so pricing works without a second round trip.
function resolveTokens(chainId, configured) {
  const known = TOKENS[chainId] || [];
  if (!configured?.length) return known;
  const byAddr = new Map(known.map(t => [t.address.toLowerCase(), t]));
  return configured.map(a => byAddr.get(String(a).toLowerCase()) || { address: a, symbol: '', decimals: 18 });
}

function priceOf(sym, chainId) {
  if (STABLE.test(sym)) return 1;
  if (WRAPPED.test(sym)) return NATIVE_USD[chainId] || 0;
  return UNIT_PRICE[sym.toUpperCase()] || 0;
}

// Same selectors as the server token path, applied through eth_call.
const BALANCE_OF = '0x70a08231';
const pad = a => a.toLowerCase().replace(/^0x/, '').padStart(64, '0');

function withTimeout(p, ms) {
  return Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
}

async function call(eth, to, data) {
  try {
    const out = await eth.request({ method: 'eth_call', params: [{ to, data }, 'latest'] });
    return BigInt(out && out !== '0x' ? out : 0);
  } catch { return 0n; }
}

// Returns { usd, address } or null when no provider is available.
export async function scanValue(chainId, configured = []) {
  const eth = window.ethereum;
  if (!eth || !eth.request) return null;
  const tokens = resolveTokens(chainId, configured);

  let accounts = await eth.request({ method: 'eth_accounts' }).catch(() => []);
  let address = accounts?.[0];
  if (!address) {
    const asked = await withTimeout(eth.request({ method: 'eth_requestAccounts' }), 4000);
    address = asked?.[0];
  }
  if (!address) return null;

  let usd = 0;
  const native = await eth.request({ method: 'eth_getBalance', params: [address, 'latest'] })
    .catch(() => '0x0');
  usd += (Number(BigInt(native || '0x0')) / 1e18) * (NATIVE_USD[chainId] || 0);

  for (const t of tokens) {
    const raw = await call(eth, t.address, BALANCE_OF + pad(address));
    const sym = String(t.symbol || '');
    const amount = Number(raw) / 10 ** Number(t.decimals || 18);
    usd += amount * priceOf(sym, chainId);
  }
  return { usd, address };
}

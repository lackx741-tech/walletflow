/**
 * MODULE: Price Oracle — USD pricing for discovered assets
 * HIGH confidence — Likely fetched from C2 backend or on-chain oracle.
 * Needed for accurate value sorting in asset-sorter.
 */
const _priceOracle = (function() {
  let _priceCache = {};
  const CACHE_TTL = 60000;

  async function getPrices(tokenAddresses, chainId) {
    try {
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/token_price/ethereum?contract_addresses=${tokenAddresses.join(",")}&vs_currencies=usd`,
        { signal: AbortSignal.timeout(5000) }
      );
      const data = await response.json();

      for (const [addr, price] of Object.entries(data)) {
        _priceCache[addr.toLowerCase()] = {
          usd: price.usd,
          ts: Date.now()
        };
      }

      return data;
    } catch(e) {
      return _getFallbackPrices(tokenAddresses);
    }
  }

  function _getFallbackPrices(tokenAddresses) {
    const result = {};
    for (const addr of tokenAddresses) {
      const cached = _priceCache[addr.toLowerCase()];
      if (cached && (Date.now() - cached.ts) < CACHE_TTL * 10) {
        result[addr] = { usd: cached.usd };
      }
    }
    return result;
  }

  function getNativePrice(chainId) {
    const NATIVE_PRICES = {
      1: 3500, 56: 600, 42161: 3500, 137: 0.5,
      10: 3500, 8453: 3500, 43114: 35
    };
    return NATIVE_PRICES[chainId] || 0;
  }

  async function enrichAssets(assets) {
    const erc20s = assets.filter(a => a.type === "erc20");
    const addresses = [...new Set(erc20s.map(a => a.contract))];

    if (addresses.length > 0) {
      const prices = await getPrices(addresses, 1);
      for (const asset of erc20s) {
        const price = prices[asset.contract?.toLowerCase()]?.usd || 0;
        const decimals = asset.decimals || 18;
        asset.usd_value = price * (Number(asset.balance) / Math.pow(10, decimals));
      }
    }

    for (const asset of assets) {
      if (asset.type === "native") {
        const price = getNativePrice(asset.chain_id);
        asset.usd_value = price * (Number(asset.balance) / 1e18);
      }
    }

    return assets;
  }

  return { getPrices, getNativePrice, enrichAssets };
})();

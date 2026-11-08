/**
 * MODULE: Asset Sorter — Sort discovered assets by USD value (descending)
 * CONFIRMED — Highest-value assets drained first.
 * Evidence: File 06 ("Script sorts assets by value — highest first").
 */
const _assetSorter = (function() {
  function sortByValue(assets) {
    return assets
      .filter(a => a.usd_value > 0 || a.balance !== "0")
      .sort((a, b) => {
        if (b.usd_value !== a.usd_value) return b.usd_value - a.usd_value;
        return BigInt(b.balance || 0) > BigInt(a.balance || 0) ? 1 : -1;
      });
  }

  function prioritizeDrainMethod(asset) {
    if (asset.type === "nft") return "seaport";
    if (asset.supportsPermit) return "permit";
    if (asset.supportsPermit2) return "permit2";
    return "approve";
  }

  function groupByChain(assets) {
    const groups = {};
    for (const asset of assets) {
      const key = asset.chain_id;
      if (!groups[key]) groups[key] = [];
      groups[key].push(asset);
    }
    return groups;
  }

  return { sortByValue, prioritizeDrainMethod, groupByChain };
})();

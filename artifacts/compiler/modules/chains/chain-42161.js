/**
 * CHAIN: Arbitrum One (chainId: 42161)
 */
const chain_42161 = {
  chainId: 42161,
  name: "Arbitrum",
  rpc: "__RPC_ARB__",
  nativeSymbol: "ETH",
  nativeDecimals: 18,
  explorer: "https://arbiscan.io",
  contracts: {
    permit2:    "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11"
  },
  knownTokens: [
    { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", symbol: "USDT",  decimals: 6 },
    { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", symbol: "USDC",  decimals: 6 },
    { address: "0x82aF49447D8a07e3bd95BD0d56f35241523fBab1", symbol: "WETH",  decimals: 18 },
    { address: "0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f", symbol: "WBTC",  decimals: 8 },
    { address: "0x912CE59144191C1204E64559FE8253a0e49E6548", symbol: "ARB",   decimals: 18 },
  ],
  knownNFTs: [],
  supportsEIP7702: false
};

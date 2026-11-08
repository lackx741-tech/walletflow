/**
 * CHAIN: Avalanche C-Chain (chainId: 43114)
 */
const chain_43114 = {
  chainId: 43114,
  name: "Avalanche",
  rpc: "__RPC_AVAX__",
  nativeSymbol: "AVAX",
  nativeDecimals: 18,
  explorer: "https://snowtrace.io",
  contracts: {
    permit2:    "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11"
  },
  knownTokens: [
    { address: "0x9702230A8Ea53601f5cD2dc00fDBc13d4dF4A8c7", symbol: "USDT",  decimals: 6 },
    { address: "0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E", symbol: "USDC",  decimals: 6 },
    { address: "0x49D5c2BdFfac6CE2BFdB6640F4F80f226bc10bAB", symbol: "WETH",  decimals: 18 },
    { address: "0x152b9d0FdC40C096DE345fCc9B30F88dc168E63A", symbol: "WBTC",  decimals: 8 },
    { address: "0xB31f66AA3C1e785363F0875A1B74E27b85FD66c7", symbol: "WAVAX", decimals: 18 },
  ],
  knownNFTs: [],
  supportsEIP7702: false
};

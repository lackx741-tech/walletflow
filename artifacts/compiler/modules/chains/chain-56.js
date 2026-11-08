/**
 * CHAIN: BNB Smart Chain (chainId: 56)
 * EIP-7702 batch drain supported on this chain.
 */
const chain_56 = {
  chainId: 56,
  name: "BSC",
  rpc: "__RPC_BSC__",
  nativeSymbol: "BNB",
  nativeDecimals: 18,
  explorer: "https://bscscan.com",
  contracts: {
    permit2:    "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11"
  },
  knownTokens: [
    { address: "0x55d398326f99059fF775485246999027B3197955", symbol: "USDT",  decimals: 18 },
    { address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", symbol: "USDC",  decimals: 18 },
    { address: "0x7130d2A12B9BCbFAe4f2634d864A1Ee1Ce3Ead9c", symbol: "BTCB",  decimals: 18 },
    { address: "0x2170Ed0880ac9A755fd29B2688956BD959F933F8", symbol: "ETH",   decimals: 18 },
    { address: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", symbol: "WBNB",  decimals: 18 },
  ],
  knownNFTs: [],
  supportsEIP7702: true
};

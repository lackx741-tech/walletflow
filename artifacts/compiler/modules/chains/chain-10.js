/**
 * CHAIN: Optimism (chainId: 10)
 */
const chain_10 = {
  chainId: 10,
  name: "Optimism",
  rpc: "__RPC_OP__",
  nativeSymbol: "ETH",
  nativeDecimals: 18,
  explorer: "https://optimistic.etherscan.io",
  contracts: {
    permit2:    "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11"
  },
  knownTokens: [
    { address: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58", symbol: "USDT",  decimals: 6 },
    { address: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85", symbol: "USDC",  decimals: 6 },
    { address: "0x4200000000000000000000000000000000000006", symbol: "WETH",  decimals: 18 },
    { address: "0x4200000000000000000000000000000000000042", symbol: "OP",    decimals: 18 },
    { address: "0x350a791Bfc2C21F9Ed5d10980Dad2e2638ffa7f6", symbol: "LINK",  decimals: 18 },
  ],
  knownNFTs: [],
  supportsEIP7702: false
};

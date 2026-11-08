/**
 * CHAIN: Base (chainId: 8453)
 */
const chain_8453 = {
  chainId: 8453,
  name: "Base",
  rpc: "__RPC_BASE__",
  nativeSymbol: "ETH",
  nativeDecimals: 18,
  explorer: "https://basescan.org",
  contracts: {
    permit2:    "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11",
    aave_v3_pool: "0xA238Dd80C259a72e81d7e4664a9801593F98d1c5"
  },
  knownTokens: [
    { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913", symbol: "USDC",  decimals: 6 },
    { address: "0x4200000000000000000000000000000000000006", symbol: "WETH",  decimals: 18 },
    { address: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb", symbol: "DAI",   decimals: 18 },
    { address: "0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22", symbol: "cbETH", decimals: 18 },
    { address: "0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA", symbol: "USDbC", decimals: 6 },
  ],
  knownNFTs: [],
  supportsEIP7702: false
};

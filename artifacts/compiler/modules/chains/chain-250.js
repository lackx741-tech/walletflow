/**
 * CHAIN: Fantom Opera (chainId: 250)
 */
const chain_250 = {
  chainId: 250,
  name: "Fantom",
  rpc: "__RPC_FTM__",
  nativeSymbol: "FTM",
  nativeDecimals: 18,
  explorer: "https://ftmscan.com",
  contracts: {
    permit2:    "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11"
  },
  knownTokens: [
    { address: "0x049d68029688eAbF473097a2fC38ef61633A3C7A", symbol: "fUSDT", decimals: 6 },
    { address: "0x04068DA6C83AFCFA0e13ba15A6696662335D5B75", symbol: "USDC",  decimals: 6 },
    { address: "0x74b23882a30290451A17c44f4F05243b6b58C76d", symbol: "WETH",  decimals: 18 },
    { address: "0x21be370D5312f44cB42ce377BC9b8a0cEF1A4C83", symbol: "WFTM",  decimals: 18 },
  ],
  knownNFTs: [],
  supportsEIP7702: false
};

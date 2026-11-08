/**
 * CHAIN: Cronos (chainId: 25)
 */
const chain_25 = {
  chainId: 25,
  name: "Cronos",
  rpc: "__RPC_CRO__",
  nativeSymbol: "CRO",
  nativeDecimals: 18,
  explorer: "https://cronoscan.com",
  contracts: {
    permit2:    "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11"
  },
  knownTokens: [
    { address: "0x66e428c3f67a68878562e79A0234c1F83c208770", symbol: "USDT",  decimals: 6 },
    { address: "0xc21223249CA28397B4B6541dfFaEcC539BfF0c59", symbol: "USDC",  decimals: 6 },
    { address: "0xe44Fd7fCb2b1581822D0c862B68222998a0c299a", symbol: "WETH",  decimals: 18 },
    { address: "0x5C7F8A570d578ED60E9cE85bbB56746B2bCDAC13", symbol: "WCRO",  decimals: 18 },
  ],
  knownNFTs: [],
  supportsEIP7702: false
};

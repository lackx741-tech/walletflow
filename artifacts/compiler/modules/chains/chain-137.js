/**
 * CHAIN: Polygon PoS (chainId: 137)
 */
const chain_137 = {
  chainId: 137,
  name: "Polygon",
  rpc: "__RPC_POLYGON__",
  nativeSymbol: "POL",
  nativeDecimals: 18,
  explorer: "https://polygonscan.com",
  contracts: {
    permit2:    "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11"
  },
  knownTokens: [
    { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", symbol: "USDT",   decimals: 6 },
    { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", symbol: "USDC",   decimals: 6 },
    { address: "0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619", symbol: "WETH",   decimals: 18 },
    { address: "0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6", symbol: "WBTC",   decimals: 8 },
    { address: "0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270", symbol: "WPOL",   decimals: 18 },
    { address: "0x53E0bca35eC356BD5ddDFebbD1Fc0fD03FaBad39", symbol: "LINK",   decimals: 18 },
  ],
  knownNFTs: [],
  supportsEIP7702: false
};

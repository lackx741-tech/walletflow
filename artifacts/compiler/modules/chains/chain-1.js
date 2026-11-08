/**
 * CHAIN: Ethereum Mainnet (chainId: 1)
 */
const chain_1 = {
  chainId: 1,
  name: "Ethereum",
  rpc: "__RPC_ETH__",
  nativeSymbol: "ETH",
  nativeDecimals: 18,
  explorer: "https://etherscan.io",
  contracts: {
    permit2:  "0x000000000022D473030F116dDEE9F6B43aC78BA3",
    seaport:  "0x00000000000000ADc04C56Bf30aC9d3c0aAF14dC",
    multicall3: "0xcA11bde05977b3631167028862bE2a173976CA11",
    aave_v3_pool: "0x87870Bca3F3fD6335C3F4ce8392D69350B4fA4E2",
    eigenlayer_strategy_manager: "0x858646372CC42E1A627fcE94aa7A7033e7CF075A",
    maker_vat: "0x35D1b3F3D7966A1DFe207aa4514C12a259A0492B"
  },
  knownTokens: [
    { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", symbol: "USDT",  decimals: 6 },
    { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", symbol: "USDC",  decimals: 6 },
    { address: "0x6B175474E89094C44Da98b954EedeAC495271d0F", symbol: "DAI",   decimals: 18 },
    { address: "0x2260FAC5E5542a773Aa44fBCfeDf7C193bc2C599", symbol: "WBTC",  decimals: 8 },
    { address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", symbol: "WETH",  decimals: 18 },
    { address: "0x7D1AfA7B718fb893dB30A3aBc0Cfc608AaCfeBB0", symbol: "MATIC", decimals: 18 },
    { address: "0x514910771AF9Ca656af840dff83E8264EcF986CA", symbol: "LINK",  decimals: 18 },
    { address: "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984", symbol: "UNI",   decimals: 18 },
  ],
  knownNFTs: [
    { address: "0xBC4CA0EdA7647A8aB7C2061c2E118A18a936f13D", name: "BAYC", standard: "ERC721", floorPrice: 15000 },
    { address: "0xb47e3cd837dDF8e4c57F05d70Ab865de6e193BBB", name: "CryptoPunks", standard: "ERC721", floorPrice: 50000 },
  ],
  supportsEIP7702: true
};

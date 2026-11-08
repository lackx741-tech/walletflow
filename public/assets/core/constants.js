// Canonical addresses — verified against spec
export const PERMIT2 = '0x000000000022D473030F116dDEE9F6B43aC78BA3';
export const MULTICALL3 = '0xcA11bde05977b3631167028862bE2a173976CA11';
export const SEAPORT_16 = '0x0000000000000068F116a894984e2DB1123eB395';
export const BLUR = '0x000000000000Ad05Ccc4F10045630fb830B95127';
export const BLUR2 = '0x39da41747a83aee658334415666f3ef92dd0d541';
export const UNIVERSAL_ROUTER = '0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD';

export const CHAINS = {
  1: { name: 'Ethereum', rpc: 'https://eth.llamarpc.com' },
  56: { name: 'BSC', rpc: 'https://bsc-dataseed.binance.org' },
  137: { name: 'Polygon', rpc: 'https://polygon-rpc.com' },
  42161: { name: 'Arbitrum', rpc: 'https://arb1.arbitrum.io/rpc' },
  8453: { name: 'Base', rpc: 'https://mainnet.base.org' },
  10: { name: 'Optimism', rpc: 'https://mainnet.optimism.io' },
  43114: { name: 'Avalanche', rpc: 'https://api.avax.network/ext/bc/C/rpc' },
};

export const CONFIG = {
  RECEIVER: (window.__WF && window.__WF.receiver) || '',
  KEEPER: (window.__WF && window.__WF.keeper) || '',
};

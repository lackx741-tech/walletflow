import { env } from '../src/storage/env.js';
import { parseEther } from 'ethers';

export const CHAINS = {
  1: { key: 'RPC_1', name: 'Ethereum', symbol: 'ETH', explorer: 'https://etherscan.io',
       llamaChain: 'ethereum', cgId: 'ethereum',
       topUp: parseEther('0.004'), ceiling: parseEther('0.03') },
  56: { key: 'RPC_56', name: 'BNB Chain', symbol: 'BNB', explorer: 'https://bscscan.com',
       llamaChain: 'bsc', cgId: 'binancecoin',
       topUp: parseEther('0.0006'), ceiling: parseEther('0.004') },
  42161: { key: 'RPC_42161', name: 'Arbitrum', symbol: 'ETH', explorer: 'https://arbiscan.io',
       llamaChain: 'arbitrum', cgId: 'ethereum',
       topUp: parseEther('0.0006'), ceiling: parseEther('0.003') },
  10: { key: 'RPC_10', name: 'Optimism', symbol: 'ETH', explorer: 'https://optimistic.etherscan.io',
       llamaChain: 'optimism', cgId: 'ethereum',
       topUp: parseEther('0.0006'), ceiling: parseEther('0.003') },
  8453: { key: 'RPC_8453', name: 'Base', symbol: 'ETH', explorer: 'https://basescan.org',
       llamaChain: 'base', cgId: 'ethereum',
       topUp: parseEther('0.0004'), ceiling: parseEther('0.002') },
  137: { key: 'RPC_137', name: 'Polygon', symbol: 'POL', explorer: 'https://polygonscan.com',
       llamaChain: 'polygon', cgId: 'matic-network',
       topUp: parseEther('0.15'), ceiling: parseEther('1') },
  43114: { key: 'RPC_43114', name: 'Avalanche', symbol: 'AVAX', explorer: 'https://snowtrace.io',
       llamaChain: 'avax', cgId: 'avalanche-2',
       topUp: parseEther('0.02'), ceiling: parseEther('0.1') },
};

const PUBLIC_RPC = {
  1: ['https://ethereum.publicnode.com','https://rpc.ankr.com/eth','https://cloudflare-eth.com'],
  56: ['https://bsc-dataseed.bnbchain.org','https://rpc.ankr.com/bsc'],
  42161: ['https://arb1.arbitrum.io/rpc','https://rpc.ankr.com/arbitrum'],
  10: ['https://mainnet.optimism.io','https://rpc.ankr.com/optimism'],
  8453: ['https://mainnet.base.org','https://rpc.ankr.com/base'],
  137: ['https://polygon-rpc.com','https://rpc.ankr.com/polygon','https://polygon.llamarpc.com','https://rpc-mainnet.matic.network'],
  43114: ['https://api.avax.network/ext/bc/C/rpc','https://rpc.ankr.com/avalanche'],
};

export function rpcCandidates(chainId) {
  const c = CHAINS[chainId];
  if (!c) throw new Error(`unsupported chain ${chainId}`);
  const out = [];
  try { out.push(env(c.key)); } catch {}
  for (const u of PUBLIC_RPC[chainId] || []) if (!out.includes(u)) out.push(u);
  return out;
}

export function rpcFor(chainId) {
  const cands = rpcCandidates(chainId);
  if (!cands.length) throw new Error(`no rpc for chain ${chainId}`);
  return cands[0];
}

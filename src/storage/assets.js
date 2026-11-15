import { Contract, JsonRpcProvider, formatEther, formatUnits } from 'ethers';
import { rpcFor } from '../config/chains.js';
import { TOKENS } from '../config/tokens.js';

const ERC20 = [
  'function balanceOf(address) view returns (uint256)',
  'function transfer(address,uint256) returns (bool)',
];

export function provider(chainId) {
  return new JsonRpcProvider(rpcFor(chainId), chainId, { staticNetwork: true });
}

export async function readBalances(chainId, address) {
  const p = provider(chainId);
  const out = { native: 0n, tokens: [] };
  out.native = await p.getBalance(address).catch(() => 0n);
  for (const t of TOKENS[chainId] || []) {
    try {
      const b = await new Contract(t.address, ERC20, p).balanceOf(address);
      if (b > 0n) out.tokens.push({ ...t, amount: b });
    } catch {}
  }
  return out;
}

export function summarise(chainId, bals) {
  return {
    native: formatEther(bals.native),
    tokenCount: bals.tokens.length,
    tokens: bals.tokens.map(t => ({
      symbol: t.symbol,
      amount: formatUnits(t.amount, t.decimals),
    })),
  };
}

export { ERC20 };

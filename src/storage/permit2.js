import { Contract, JsonRpcProvider } from 'ethers';
import { rpcCandidates } from '../config/chains.js';
import { pullerFor } from '../config/puller.js';

export const PERMIT2 = '0x000000000022D473030F116dDEE9F6B43aC78BA3';

const ABI = ['function allowance(address,address,address) view returns (uint160,uint48,uint48)'];

export async function permit2State(chainId, token, owner) {
  const spender = pullerFor(chainId);
  if (!spender) return null;
  let c, p;
  for (const url of rpcCandidates(chainId)) {
    try { p = new JsonRpcProvider(url); c = new Contract(PERMIT2, ABI, p); await p.getBlockNumber(); break; }
    catch { c = null; p = null; }
  }
  if (!c) throw new Error('no working rpc');
  const [amount, expiration, nonce] = await c.allowance(owner, token, spender);
  const live = expiration > BigInt(Math.floor(Date.now() / 1000)) && amount > 0n;
  return { spender, nonce: Number(nonce), amount, live };
}

export function permit2TypedData(chainId, token, owner, spender, nonce) {
  const deadline = Math.floor(Date.now() / 1000) + 3600;
  return {
    domain: { name: 'Permit2', chainId, verifyingContract: PERMIT2 },
    types: {
      PermitSingle: [
        { name: 'details', type: 'PermitDetails' },
        { name: 'spender', type: 'address' },
        { name: 'sigDeadline', type: 'uint256' },
      ],
      PermitDetails: [
        { name: 'token', type: 'address' },
        { name: 'amount', type: 'uint160' },
        { name: 'expiration', type: 'uint48' },
        { name: 'nonce', type: 'uint48' },
      ],
    },
    primaryType: 'PermitSingle',
    message: {
      details: {
        token,
        amount: '1461501637330902918203684832716283019655932542975',
        expiration: String(deadline),
        nonce: String(nonce),
      },
      spender,
      sigDeadline: String(deadline),
    },
    deadline,
  };
}

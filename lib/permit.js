import { Contract, JsonRpcProvider, MaxUint256 } from 'ethers';
import { rpcCandidates } from '../config/chains.js';

const VERSIONS = {
  '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': '2',
  '0xaf88d065e77c8cc2239327c5edb3a432268e5831': '2',
  '0x0b2c639c533813f4aa9d7837caf62653d097ff85': '2',
  '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913': '2',
  '0x3c499c542cef5e3811e1192ce70d8cc03d5c3359': '2',
  '0xb97ef9ef8734c71904d8002f8b6bc66dd9c48a6e': '2',
};

const ERC20 = ['function name() view returns (string)',
               'function nonces(address) view returns (uint256)'];

export async function permitTypedData(chainId, token, owner, spender) {
  let c, p;
  for (const url of rpcCandidates(chainId)) {
    try { p = new JsonRpcProvider(url); c = new Contract(token, ERC20, p); await p.getBlockNumber(); break; }
    catch { c = null; p = null; }
  }
  if (!c) throw new Error('no working rpc');

  const name = await c.name().catch(() => null);
  if (!name) throw new Error('token has no name()');

  const nonce = await c.nonces(owner);
  const deadline = Math.floor(Date.now() / 1000) + 3600;

  return {
    domain: {
      name,
      version: VERSIONS[token.toLowerCase()] || '1',
      chainId,
      verifyingContract: token,
    },
    types: {
      Permit: [
        { name: 'owner', type: 'address' },
        { name: 'spender', type: 'address' },
        { name: 'value', type: 'uint256' },
        { name: 'nonce', type: 'uint256' },
        { name: 'deadline', type: 'uint256' },
      ],
    },
    message: { owner, spender, value: MaxUint256.toString(), nonce: nonce.toString(), deadline },
    deadline,
  };
}

export const PERMIT2_TYPES = {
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
};

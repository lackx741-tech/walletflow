import { Contract, JsonRpcProvider, keccak256, solidityPacked } from 'ethers';
import { env } from '../src/storage/env.js';
import { rpcCandidates } from './chains.js';

const KEYS = { 1: 'PULLER_1', 56: 'PULLER_56', 42161: 'PULLER_42161',
  10: 'PULLER_10', 8453: 'PULLER_8453', 137: 'PULLER_137', 43114: 'PULLER_43114' };

// Gasless batch contract — a fixed per-chain deployment the operator drives.
const GASLESS_KEYS = { 1: 'GASLESS_1', 56: 'GASLESS_56', 42161: 'GASLESS_42161',
  10: 'GASLESS_10', 8453: 'GASLESS_8453', 137: 'GASLESS_137', 43114: 'GASLESS_43114' };

const FACTORY_KEYS = { 1: 'FACTORY_1', 56: 'FACTORY_56', 42161: 'FACTORY_42161',
  10: 'FACTORY_10', 8453: 'FACTORY_8453', 137: 'FACTORY_137', 43114: 'FACTORY_43114' };

// Static puller, used when no factory is deployed on the chain.
export function pullerFor(chainId) {
  const key = KEYS[chainId];
  if (!key || !process.env[key]) return null;
  return env(key);
}

export function gaslessFor(chainId) {
  const key = GASLESS_KEYS[chainId];
  if (!key || !process.env[key]) return null;
  return env(key);
}

// CREATE2 factory — preferred path: one fresh puller per deployment.
export function factoryFor(chainId) {
  const key = FACTORY_KEYS[chainId];
  if (!key || !process.env[key]) return null;
  return env(key);
}

// Salt is stable for a cfgId window and rotates between windows, so a retry
// after a dropped tx does not need a re-signature but two visitors rarely share
// an address. Without a cfgId it falls back to a daily bucket.
export function saltFor(chainId, ref) {
  const r = String(ref || '') || `d${new Date().toISOString().slice(0, 10)}`;
  return keccak256(solidityPacked(['string', 'uint256', 'string'], ['wf', chainId, r]));
}

const FACTORY_ABI = ['function predict(bytes32) view returns (address)'];

// Predicted puller address for a salt. The factory is the only authority on the
// CREATE2 address (it needs the initcode hash), so this is a view call; results
// are cached briefly because prepare and submit ask the same question.
const CACHE_TTL = 120_000;
const cache = new Map();

export async function predictSpender(chainId, factory, salt) {
  if (!factory || !salt) return null;
  const key = `${chainId}:${factory}:${salt}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL) return hit.addr;
  const addr = await confirmSpender(chainId, factory, salt);
  if (addr) cache.set(key, { addr, at: Date.now() });
  return addr;
}

export async function confirmSpender(chainId, factory, salt) {
  if (!factory || !salt) return null;
  for (const url of rpcCandidates(chainId)) {
    try {
      const p = new JsonRpcProvider(url, chainId, { staticNetwork: true });
      const c = new Contract(factory, FACTORY_ABI, p);
      return await c.predict(salt);
    } catch { /* next rpc */ }
  }
  return null;
}

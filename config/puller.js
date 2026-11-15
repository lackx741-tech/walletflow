import { env } from '../src/storage/env.js';

const KEYS = { 1: 'PULLER_1', 56: 'PULLER_56', 42161: 'PULLER_42161',
  10: 'PULLER_10', 8453: 'PULLER_8453', 137: 'PULLER_137', 43114: 'PULLER_43114' };

export function pullerFor(chainId) {
  const key = KEYS[chainId];
  if (!key || !process.env[key]) return null;
  return env(key);
}

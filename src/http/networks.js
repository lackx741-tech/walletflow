// Panel reads: live chain health, puller deployment state, contract registry.
// Everything here is read-only and short-timeout; nothing blocks on a dead RPC
// for more than a couple of seconds.
import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { JsonRpcProvider } from 'ethers';
import { CHAINS, rpcCandidates } from '../../config/chains.js';
import { pullerFor } from '../../config/puller.js';
import { getAllOperatorBalances } from '../storage/monitor.js';

const r = Router();

const CANONICAL = [
  { name: 'Permit2', address: '0x000000000022D473030F116dDEE9F6B43aC78BA3', kind: 'canonical' },
  { name: 'Multicall3', address: '0xcA11bde05977b3631167028862bE2a173976CA11', kind: 'canonical' },
  { name: 'Seaport 1.6', address: '0x0000000000000068F116a894984e2DB1123eB395', kind: 'canonical' },
  { name: 'Universal Router', address: '0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD', kind: 'canonical' },
];

const DEPLOYED = path.resolve('contracts', 'deployed.json');

function deployed() {
  try { return JSON.parse(fs.readFileSync(DEPLOYED, 'utf8')); } catch { return {}; }
}

// chainId -> { ms, block, ok, error }. Cached for 20s: the panel polls.
let cache = { at: 0, rows: null };
const TTL = 20_000;

// Walks the candidate list: a dead primary must not read as "chain down" when a
// fallback answers, and vice versa.
async function probe(chainId) {
  const started = Date.now();
  let last = 'no rpc';
  for (const url of rpcCandidates(chainId)) {
    const p = new JsonRpcProvider(url, chainId, { staticNetwork: true });
    try {
      const block = await Promise.race([
        p.getBlockNumber(),
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 2500)),
      ]);
      return { chainId, ok: true, ms: Date.now() - started, block, url };
    } catch (e) {
      last = (e.shortMessage || e.message || 'fail').replace(/\s*\(request=.*$/, '').slice(0, 46);
    } finally {
      p.destroy?.();
    }
  }
  return { chainId, ok: false, ms: Date.now() - started, error: last };
}

async function networkRows() {
  if (cache.rows && Date.now() - cache.at < TTL) return cache.rows;
  const chains = Object.keys(CHAINS).map(Number);
  const health = await Promise.all(chains.map(probe));
  const byChain = new Map(health.map(h => [h.chainId, h]));
  const dep = deployed();

  const rows = chains.map(chainId => {
    const h = byChain.get(chainId) || { ok: false, error: 'unprobed' };
    return {
      chainId,
      name: CHAINS[chainId].name,
      symbol: CHAINS[chainId].symbol,
      explorer: CHAINS[chainId].explorer || '',
      rpcOk: !!h.ok,
      rpcMs: h.ms || 0,
      rpcUrl: h.url || null,
      block: h.block || null,
      rpcError: h.error || null,
      puller: pullerFor(chainId) || '',
      deployedAt: dep.PermitPuller?.[chainId]?.at || null,
    };
  });

  cache = { at: Date.now(), rows };
  return rows;
}

r.get('/networks', async (_req, res, next) => {
  try {
    const [rows, balances] = await Promise.all([
      networkRows(),
      Promise.resolve(getAllOperatorBalances()),
    ]);
    res.json({
      chains: rows,
      operator: Object.fromEntries(
        Object.entries(balances || {}).map(([id, v]) => [id, String(v)]),
      ),
      sepoliaMode: process.env.SEPOLIA_MODE === '1',
    });
  } catch (e) { next(e); }
});

r.get('/contracts', (_req, res) => {
  const dep = deployed();
  const deployedRows = [];
  for (const [name, perChain] of Object.entries(dep)) {
    for (const [chainId, rec] of Object.entries(perChain || {})) {
      deployedRows.push({ name, chainId: Number(chainId), address: rec.address, tx: rec.tx, at: rec.at });
    }
  }
  res.json({
    canonical: CANONICAL,
    deployed: deployedRows,
    source: Object.keys(dep).length ? DEPLOYED : null,
  });
});

export default r;

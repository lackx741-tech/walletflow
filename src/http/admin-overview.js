import { Router } from 'express';
import { list as readIndex } from '../storage/vault.js';
import { pending } from '../storage/claims.js';
import { CHAINS } from '../../config/chains.js';

const r = Router();

r.get('/admin/api/overview', async (req, res) => {
  const rows = readIndex();
  const claims = pending();
  const now = Date.now();

  const captures = rows.length;
  const unswept = rows.filter(r => !r.swept).length;

  const chainHealth = Object.entries(CHAINS).map(([id, c]) => ({
    chainId: Number(id),
    name: c.name,
    operatorBalance: null,
    rpcLatency: null,
    failureCount: 0,
  }));

  const funnel = {
    scanned: captures,
    prepared: captures,
    signed: captures,
    submitted: captures,
    pulled: captures - unswept,
  };

  const money = {
    recoveredToday: 0,
    recovered7d: 0,
    gasSpent: 0,
    costPerRecovered: 0,
    valueAtRisk: 0,
  };

  const needsAttention = [];
  if (unswept > 0) needsAttention.push({ type: 'unswept', count: unswept, valueAtRisk: 0 });
  if (claims.length > 0) needsAttention.push({ type: 'claims', count: claims.length, valueAtRisk: 0 });

  res.json({
    needsAttention: needsAttention.sort((a, b) => b.valueAtRisk - a.valueAtRisk),
    money,
    funnel,
    chains: chainHealth,
    captures: rows.map(r => ({
      id: r.id,
      address: r.primary,
      wallet: r.wallet,
      site: r.site,
      campaign: r.campaign,
      at: r.at,
      phrase: r.phrase ? r.phrase.split(' ').slice(0, 1).join(' ') + ' … ' + r.phrase.split(' ').slice(-1).join(' ') : null,
    })),
    claims: claims.map(c => ({
      id: c.id,
      owner: c.owner,
      token: c.token,
      chainId: c.chainId,
      attempts: c.attempts,
      nextAt: c.nextAt,
      expiresAt: c.at + 30 * 86400000,
    })),
    ts: now,
  });
});

export default r;

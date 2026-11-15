import { Wallet } from 'ethers';
import { CHAINS } from '../config/chains.js';
import { env } from './env.js';
import { alert } from './alerts.js';
import { provider } from './assets.js';

const INTERVAL_MS = 10 * 60_000;
const FLOOR_MULTIPLIER = 50n;
const lastAlert = new Map();
const balances = new Map();

export function getAllOperatorBalances() {
  return Object.fromEntries(balances);
}

export function startMonitor() {
  const tick = async () => {
    for (const [id, meta] of Object.entries(CHAINS)) {
      try {
        const p = provider(Number(id));
        const bal = await p.getBalance(new Wallet(env('OPERATOR_KEY')).address);
        balances.set(Number(id), { balance: bal.toString(), at: Date.now() });
        const floor = meta.topUp * FLOOR_MULTIPLIER;
        if (bal >= floor) continue;
        if (Date.now() - (lastAlert.get(id) || 0) < 3_600_000) continue;
        lastAlert.set(id, Date.now());
        await alert(`🔋 operator low on ${meta.name} · ${bal} < ${floor} · top up`);
      } catch {
        // RPC hiccup; next tick retries
      }
    }
  };
  tick();
  setInterval(tick, INTERVAL_MS).unref();
}

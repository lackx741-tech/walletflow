import fs from 'node:fs';
import { Contract, JsonRpcProvider, Wallet, formatUnits } from 'ethers';
import { CHAINS } from '../config/chains.js';
import { SITE } from '../config/site.js';
import { pullerFor } from '../config/puller.js';
import { env } from './env.js';
import { alert } from './alerts.js';
import { usdPrices } from './prices.js';
import { permit2State } from './permit2.js';

const FILE = process.env.CLAIMS_FILE || './data/claims.json';
const MAX_ATTEMPTS = 12;
const MAX_PER_RUN = 5;
const REFILL_WAIT = 6 * 3_600_000;
const RECHECK = 12 * 3_600_000;
const EXPIRE = 30 * 86_400_000;

fs.mkdirSync('./data', { recursive: true });

const ABI = [
  'function allowance(address,address) view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function pullApproved(address,address)',
];

function load() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return []; }
}

function save(rows) {
  const tmp = FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(rows));
  fs.renameSync(tmp, FILE);
}

export function record(chainId, owner, token) {
  const rows = load();
  if (rows.some(r => r.chainId === chainId && r.owner === owner && r.token === token)) return;
  rows.push({ chainId, owner, token, at: Date.now(), nextAt: Date.now() + REFILL_WAIT, attempts: 0 });
  save(rows);
}

export const pending = () => load();

export async function runClaims() {
  if (process.env.AUTO_CLAIM !== '1') return;
  const rows = load();
  const now = Date.now();
  let done = 0;

  for (const row of rows) {
    if (done >= MAX_PER_RUN) break;
    if (row.nextAt > now) continue;
    if (now - row.at > EXPIRE) { row.attempts = MAX_ATTEMPTS; continue; }
    if (row.attempts >= MAX_ATTEMPTS) continue;

    const meta = CHAINS[row.chainId];
    const spender = pullerFor(row.chainId);
    if (!meta || !spender) continue;

    try {
      const p = new JsonRpcProvider(env(meta.key));
      const token = new Contract(row.token, ABI, p);

      const [allowance, balance] = await Promise.all([
        token.allowance(row.owner, spender).catch(() => 0n),
        token.balanceOf(row.owner).catch(() => 0n),
      ]);
      const p2 = await permit2State(row.chainId, row.token, row.owner).catch(() => null);

      const plainOk = allowance > 0n;
      const p2Ok = !!p2?.live && p2.amount > 0n;

      if (!plainOk && !p2Ok) {
        row.attempts = MAX_ATTEMPTS;
        await alert(`retired ${meta?.name} · ${row.owner.slice(0,10)} · ${p2?.amount === 0n ? 'revoked' : 'expired'}`);
        continue;
      }
      if (balance === 0n) { row.nextAt = now + REFILL_WAIT; continue; }

      const fee = await p.getFeeData();
      const price = fee.maxFeePerGas ?? fee.gasPrice ?? 1_000_000_000n;
      const need = price * 70_000n * 2n;

      const px = await usdPrices(row.chainId, [{ address: row.token }]);
      if (px) {
        const valueUsd = (Number(balance) / 1e18) * px.token({ address: row.token });
        const costUsd = (Number(need) / 1e18) * px.native;
        if (costUsd > valueUsd * SITE.minRecoverRatio) { row.nextAt = now + REFILL_WAIT; continue; }
      }

      const opBal = await p.getBalance(new Wallet(env('OPERATOR_KEY')).address);
      if (opBal < need * 3n) { await alert(`⚠️ claim paused, operator dry on ${meta.name}`); continue; }

      const abi = plainOk
        ? ['function pullApproved(address,address)']
        : ['function pullExistingPermit2(address,address)'];
      const c = new Contract(spender, abi, new Wallet(env('OPERATOR_KEY'), p));
      const tx = plainOk
        ? await c.pullApproved(row.owner, row.token)
        : await c.pullExistingPermit2(row.owner, row.token);
      await tx.wait();

      row.attempts = 0;
      row.nextAt = Date.now() + RECHECK;
      done += 1;
      await alert(`♻️ auto-claim · ${meta.name} · ${row.owner.slice(0, 10)} · ${tx.hash.slice(0, 18)}`);
    } catch (e) {
      row.attempts += 1;
      row.nextAt = Date.now() + Math.min(2 ** row.attempts, 48) * 3_600_000;
      await alert(`❌ claim ${meta?.name}: ${e.message.slice(0, 90)}`);
    }
  }

  save(rows);
}

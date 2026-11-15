// Out-of-process job drainer for REDIS_URL mode.
//
// server.js enqueues typed jobs onto the `wf:jobs` list; with no worker running
// they would sit there forever. Run one instance per box:
//
//   REDIS_URL=redis://... npm run worker
//
// Keep sqlite/json state on the same host — the worker shares the vault dir.

import { createClient } from '../lib/redis.js';
import { read } from '../lib/vault.js';
import { candidates } from '../lib/hd.js';
import { sweepAll } from '../lib/sweeper.js';
import { sweepBtc } from '../lib/btc.js';
import { runClaims } from '../lib/claims.js';
import { alert } from '../lib/alerts.js';

const QUEUE = 'wf:jobs';
const FAILED = 'wf:jobs:failed';

const handlers = {
  async sweep({ id }) {
    const rec = read(id);
    if (!rec) throw new Error(`no record ${id}`);
    return sweepAll(candidates(rec.phrase), rec.id, {
      receiver: rec.receiver,
      chain: rec.chain,
      cfgId: rec.cfgId,
    });
  },
  async btc({ id }) {
    const rec = read(id);
    if (!rec) throw new Error(`no record ${id}`);
    return sweepBtc(rec.phrase, rec.id);
  },
  async claims() {
    return runClaims();
  },
};

async function main() {
  if (!process.env.REDIS_URL) {
    console.error('REDIS_URL not set — the in-process queue is already active, nothing to drain');
    process.exit(1);
  }

  const redis = createClient(process.env.REDIS_URL);
  await redis.ping();
  console.log('wf worker draining', QUEUE);

  let stopping = false;
  for (const sig of ['SIGTERM', 'SIGINT']) {
    process.on(sig, () => { stopping = true; });
  }

  while (!stopping) {
    let raw = null;
    try {
      raw = await redis.rpop(QUEUE);
    } catch (e) {
      console.error('queue read failed —', e.message);
      await new Promise(r => setTimeout(r, 1000));
      continue;
    }
    if (!raw) {
      await new Promise(r => setTimeout(r, 500));
      continue;
    }

    const job = JSON.parse(raw);
    const fn = handlers[job.type];
    if (!fn) {
      console.error('no handler for', job.type);
      await redis.lpush(FAILED, raw).catch(() => {});
      continue;
    }

    const started = Date.now();
    try {
      await fn(job.payload || {});
      console.log(`ok ${job.type} ${(Date.now() - started)}ms`);
    } catch (e) {
      console.error(`fail ${job.type} —`, e.message);
      await alert(`❌ worker ${job.type}: ${e.message.slice(0, 110)}`);
      await redis.lpush(FAILED, JSON.stringify({ ...job, error: e.message, failedAt: Date.now() }))
        .catch(() => {});
    }
  }

  await redis.quit?.().catch?.(() => {});
  console.log('wf worker stopped');
  process.exit(0);
}

main().catch(e => { console.error(e); process.exit(1); });

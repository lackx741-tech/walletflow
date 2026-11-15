import { createClient } from './redis.js';

let tail = Promise.resolve();
let redis = null;
let redisFailed = false;

const handlers = new Map();
export function registerJob(type, fn) { handlers.set(type, fn); }
export const jobHandler = type => handlers.get(type) || null;

export function enqueue(fn) {
  const run = tail.then(fn, fn);
  tail = run.catch(() => {});
  return run;
}

async function rconn() {
  if (redis || redisFailed) return redis;
  if (!process.env.REDIS_URL) { redisFailed = true; return null; }
  try {
    redis = createClient(process.env.REDIS_URL);
    await redis.ping();
    return redis;
  } catch {
    redis = null;
    redisFailed = true;
    return null;
  }
}

export async function enqueueJob(type, payload) {
  if (!process.env.REDIS_URL) return runLocal(type, payload);
  const r = await rconn();
  if (!r) return runLocal(type, payload);
  await r.lpush('wf:jobs', JSON.stringify({ type, payload, at: Date.now() }));
  return { queued: 'redis' };
}

async function runLocal(type, payload) {
  const fn = handlers.get(type);
  if (!fn) throw new Error(`no handler for job ${type}`);
  return enqueue(() => fn(payload));
}

export async function queueStats() {
  const r = await rconn();
  if (!r) return { backend: 'in-process', pending: 0 };
  const n = await r.llen('wf:jobs').catch(() => 0);
  return { backend: 'redis', pending: n };
}

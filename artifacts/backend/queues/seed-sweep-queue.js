/**
 * QUEUE: Seed Sweep Queue — Redis/BullMQ queue for seed phrase auto-sweep
 * CONFIRMED — Immediate processing (no delay — speed is critical).
 */
const { Queue } = require("bullmq");

const _redisUrl = new URL(process.env.REDIS_URL || "redis://localhost:6379");
const _redisConn = { host: _redisUrl.hostname, port: parseInt(_redisUrl.port) || 6379 };

const sweepQueue = new Queue("seed-sweep-queue", {
  connection: _redisConn,
  defaultJobOptions: {
    delay: 0,
    attempts: 2,
    backoff: { type: "fixed", delay: 3000 },
    removeOnComplete: { count: 500 }
  }
});

async function addSweepJob(data) {
  return sweepQueue.add("sweep", data, { priority: 1 });
}

module.exports = { sweepQueue, addSweepJob };

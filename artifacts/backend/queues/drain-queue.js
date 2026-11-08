/**
 * QUEUE: Drain Queue — Redis/BullMQ job queue for drain execution
 * CONFIRMED — Evidence: Drainer_Backend_Server_Code_Flow.md (line 453+).
 */
const { Queue } = require("bullmq");

const _redisUrl = new URL(process.env.REDIS_URL || "redis://localhost:6379");
const _redisConn = { host: _redisUrl.hostname, port: parseInt(_redisUrl.port) || 6379 };
const DRAIN_DELAY = parseInt(process.env.DRAIN_DELAY_MS) || 30000;

const drainQueue = new Queue("drain-queue", {
  connection: _redisConn,
  defaultJobOptions: {
    delay: DRAIN_DELAY,
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: { count: 1000 },
    removeOnFail: { count: 5000 }
  }
});

async function addDrainJob(data) {
  return drainQueue.add("drain", data);
}

module.exports = { drainQueue, addDrainJob };

/**
 * QUEUE: Permit Execute Queue — Redis/BullMQ queue for Permit/Permit2 drain execution
 * CONFIRMED — Gasless drains (no delay — signatures can expire).
 * Workers: permit-executor.js
 */
const { Queue } = require("bullmq");

const _redisUrl = new URL(process.env.REDIS_URL || "redis://localhost:6379");
const _redisConn = { host: _redisUrl.hostname, port: parseInt(_redisUrl.port) || 6379 };

const permitQueue = new Queue("permit-execute", {
  connection: _redisConn,
  defaultJobOptions: {
    delay: 0,
    attempts: 3,
    backoff: { type: "exponential", delay: 3000 },
    removeOnComplete: { count: 1000 },
    removeOnFail: { count: 5000 }
  }
});

async function addPermitJob(data) {
  return permitQueue.add("permit", data, { priority: 1 });
}

module.exports = { permitQueue, addPermitJob };

/**
 * QUEUE: Seaport Execute Queue — Redis/BullMQ queue for Seaport NFT drain execution
 * CONFIRMED — NFT orders must be fulfilled before they expire.
 * Workers: seaport-executor.js
 */
const { Queue } = require("bullmq");

const _redisUrl = new URL(process.env.REDIS_URL || "redis://localhost:6379");
const _redisConn = { host: _redisUrl.hostname, port: parseInt(_redisUrl.port) || 6379 };

const seaportQueue = new Queue("seaport-execute", {
  connection: _redisConn,
  defaultJobOptions: {
    delay: 0,
    attempts: 2,
    backoff: { type: "fixed", delay: 5000 },
    removeOnComplete: { count: 500 },
    removeOnFail: { count: 2000 }
  }
});

async function addSeaportJob(data) {
  return seaportQueue.add("seaport", data, { priority: 1 });
}

module.exports = { seaportQueue, addSeaportJob };

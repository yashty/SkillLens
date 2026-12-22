import { Queue } from 'bullmq';
import IORedis from 'ioredis';

export const QUEUE_NAME = 'job-ingestion';

export function createRedis(config, logger, options = {}) {
  const redis = new IORedis(config.REDIS_URL, options);
  redis.on('error', (err) => logger.error({ err: err.message }, 'Redis error'));
  return redis;
}

export const createQueue = (connection) =>
  new Queue(QUEUE_NAME, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: true,
      // Keep failures briefly for inspection without blocking the next scrape for long.
      removeOnFail: { age: 3600 },
    },
  });

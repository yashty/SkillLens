import { Worker } from 'bullmq';
import { loadConfig } from './config.js';
import { createLogger } from './lib/logger.js';
import { createPool } from './lib/db.js';
import { createRedis, createQueue, QUEUE_NAME } from './lib/queue.js';
import { createAi } from './lib/ai.js';
import { enqueueBoards, saveJob } from './lib/ingest.js';

const config = loadConfig();
const logger = createLogger(config);
const pool = createPool(config, logger);
// BullMQ requires maxRetriesPerRequest: null on worker connections.
const connection = createRedis(config, logger, { maxRetriesPerRequest: null });
const queue = createQueue(connection);
const ai = createAi(config);

const worker = new Worker(
  QUEUE_NAME,
  async (job) => {
    if (job.name === 'scrape') {
      const result = await enqueueBoards({ config, queue, logger });
      // Retry when nothing at all could be fetched.
      if (config.boards.length && result.failedBoards.length === config.boards.length) {
        throw new Error('All job boards failed');
      }
      return result;
    }
    return saveJob(job.data, { pool, ai, logger });
  },
  { connection, concurrency: 3, limiter: { max: 30, duration: 60000 } },
);

worker.on('failed', (job, err) => logger.error({ jobId: job?.id, err: err.message }, 'Job failed'));
worker.on('error', (err) => logger.error({ err: err.message }, 'Worker error'));

await queue.upsertJobScheduler('scheduled-scrape', { pattern: config.SCRAPE_CRON }, { name: 'scrape' });
// Removed on failure so the next restart can try again straight away.
await queue.add('scrape', {}, { jobId: 'startup-scrape', removeOnFail: true });
logger.info({ cron: config.SCRAPE_CRON, boards: config.boards, ai: Boolean(ai) }, 'Worker started');

async function shutdown(signal) {
  logger.info({ signal }, 'Shutting down worker');
  setTimeout(() => process.exit(1), 30000).unref();
  await worker.close();
  await Promise.allSettled([queue.close(), pool.end()]);
  connection.disconnect();
  process.exit(0);
}
process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);

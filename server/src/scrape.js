// One-off "scrape now": queues postings for the running worker to process.
import { loadConfig } from './config.js';
import { createLogger } from './lib/logger.js';
import { createRedis, createQueue } from './lib/queue.js';
import { enqueueBoards } from './lib/ingest.js';

const config = loadConfig();
const logger = createLogger(config);
const redis = createRedis(config, logger, { maxRetriesPerRequest: 1 });
const queue = createQueue(redis);

const result = await enqueueBoards({ config, queue, logger });
logger.info(result, 'Scrape queued');
await queue.close();
redis.disconnect();
process.exit(result.failedBoards.length === config.boards.length ? 1 : 0);

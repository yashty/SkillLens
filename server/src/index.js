import { loadConfig } from './config.js';
import { createApp } from './app.js';
import { createLogger } from './lib/logger.js';
import { createPool } from './lib/db.js';
import { createRedis, createQueue } from './lib/queue.js';
import { createAi } from './lib/ai.js';

const config = loadConfig();
const logger = createLogger(config);
const pool = createPool(config, logger);
const redis = createRedis(config, logger, { maxRetriesPerRequest: 1 });
const queue = createQueue(redis);
const ai = createAi(config);

const server = createApp({ config, pool, redis, queue, ai, logger }).listen(config.PORT, (err) => {
  if (err) {
    logger.fatal({ err }, 'Failed to start API');
    process.exit(1);
  }
  logger.info({ port: config.PORT, ai: Boolean(ai) }, 'SkillLens API listening');
});

let closing = false;
async function shutdown(signal) {
  if (closing) return;
  closing = true;
  logger.info({ signal }, 'Shutting down');
  setTimeout(() => process.exit(1), 10000).unref();
  server.close(async () => {
    await Promise.allSettled([queue.close(), pool.end()]);
    redis.disconnect();
    process.exit(0);
  });
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

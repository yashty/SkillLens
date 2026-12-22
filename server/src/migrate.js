import { loadConfig } from './config.js';
import { createLogger } from './lib/logger.js';
import { createPool } from './lib/db.js';
import { migrate } from './lib/migrations.js';

const config = loadConfig();
const logger = createLogger(config);
const pool = createPool(config, logger);

try {
  logger.info({ applied: await migrate(pool) }, 'Migrations complete');
} catch (err) {
  logger.error({ err }, 'Migration failed');
  process.exitCode = 1;
} finally {
  await pool.end();
}

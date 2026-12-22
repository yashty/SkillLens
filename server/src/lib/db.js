import pg from 'pg';

export function createPool(config, logger) {
  const pool = new pg.Pool({
    host: config.PGHOST,
    port: config.PGPORT,
    user: config.PGUSER,
    password: config.PGPASSWORD,
    database: config.PGDATABASE,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });
  // Without a listener an idle-client error would crash the process.
  pool.on('error', (err) => logger.error({ err }, 'Postgres pool error'));
  return pool;
}

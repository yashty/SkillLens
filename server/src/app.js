import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import { randomUUID } from 'node:crypto';
import { ZodError } from 'zod';
import { apiRouter } from './routes/api.js';

const withTimeout = (promise, ms = 2000) =>
  Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms).unref()),
  ]);

export function createApp(deps) {
  const { config, pool, redis, logger } = deps;
  const app = express();
  app.set('trust proxy', config.TRUST_PROXY);

  app.use(pinoHttp({
    logger,
    genReqId: (req, res) => {
      const id = randomUUID();
      res.setHeader('x-request-id', id);
      return id;
    },
    autoLogging: { ignore: (req) => req.url === '/healthz' || req.url === '/readyz' },
  }));
  app.use(helmet());
  // Same-origin by default; cross-origin callers must be listed in CORS_ORIGIN.
  if (config.corsOrigins.length) app.use(cors({ origin: config.corsOrigins }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/healthz', (req, res) => res.json({ status: 'ok' }));
  app.get('/readyz', async (req, res) => {
    const check = (promise) => withTimeout(promise).then(() => 'ok', () => 'down');
    const [postgres, redisState] = await Promise.all([check(pool.query('SELECT 1')), check(redis.ping())]);
    const ready = postgres === 'ok' && redisState === 'ok';
    res.status(ready ? 200 : 503).json({ postgres, redis: redisState });
  });

  app.use('/api', apiRouter(deps));
  app.use((req, res) => res.status(404).json({ error: 'Not found' }));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof ZodError) {
      const fields = err.issues.map((i) => i.path.join('.') || 'value');
      return res.status(400).json({ error: `Invalid input: ${fields.join(', ')}` });
    }
    const status = err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) req.log.error({ err }, 'Request failed');
    res.status(status).json({ error: status === 500 ? 'Internal server error' : 'Bad request' });
  });

  return app;
}

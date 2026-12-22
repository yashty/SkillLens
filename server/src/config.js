import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ quiet: true });

const emptyToUndefined = (value) => (value === '' ? undefined : value);
const optionalString = z.preprocess(emptyToUndefined, z.string().optional());

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  LOG_LEVEL: z.string().default('info'),
  PGHOST: z.string().default('localhost'),
  PGPORT: z.coerce.number().int().positive().default(5432),
  PGUSER: z.string().default('postgres'),
  PGPASSWORD: z.string().default(''),
  PGDATABASE: z.string().default('skilllens'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  CORS_ORIGIN: z.string().default(''),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  ADMIN_TOKEN: z.preprocess(emptyToUndefined, z.string().min(16, 'must be at least 16 characters').optional()),
  GEMINI_API_KEY: optionalString,
  GEMINI_MODEL: z.string().default('gemini-3.8-flash'),
  GREENHOUSE_BOARDS: z.string().default('vercel,figma,gitlab,stripe,databricks,okta,grafanalabs,coinbase,reddit'),
  SCRAPE_CRON: z.string().default('17 */6 * * *'),
  JOB_MAX_AGE_DAYS: z.coerce.number().int().positive().default(30),
});

export function loadConfig(env = process.env) {
  const result = schema.safeParse(env);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration - ${problems}`);
  }
  const c = result.data;
  const list = (value) => value.split(',').map((v) => v.trim()).filter(Boolean);
  return {
    ...c,
    corsOrigins: list(c.CORS_ORIGIN),
    boards: list(c.GREENHOUSE_BOARDS).filter((b) => /^[a-z0-9_-]+$/i.test(b)),
  };
}

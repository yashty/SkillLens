// Integration tests: need Postgres and Redis (PG* and REDIS_URL). Uses its own schema.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import request from 'supertest';
import { loadConfig } from '../src/config.js';
import { createApp } from '../src/app.js';
import { createLogger } from '../src/lib/logger.js';
import { createRedis, createQueue } from '../src/lib/queue.js';
import { migrate } from '../src/lib/migrations.js';
import { saveJob } from '../src/lib/ingest.js';

const TOKEN = 'test-admin-token-123456';
const config = loadConfig({
  ...process.env, LOG_LEVEL: 'silent', ADMIN_TOKEN: TOKEN, GEMINI_API_KEY: '',
  GREENHOUSE_BOARDS: 'good,broken', REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379/15',
});
const logger = createLogger(config);
const schema = 'skilllens_test';
const pool = new pg.Pool({
  host: config.PGHOST, port: config.PGPORT, user: config.PGUSER, password: config.PGPASSWORD,
  database: config.PGDATABASE, options: `-c search_path=${schema}`,
});
let redis, queue, app;

const fetchImpl = async (url) => {
  if (url.includes('/broken/')) return { ok: false, status: 500 };
  return {
    ok: true,
    json: async () => ({ jobs: [
      { id: 1, title: 'Backend Engineer', absolute_url: 'https://example.com/1', location: { name: 'Remote, US' }, content: 'Docker' },
      { id: 2, title: 'Recruiter', absolute_url: 'https://example.com/2', content: '' },
    ] }),
  };
};

const posting = (n, rawText, location = 'Pune, India') => ({
  company: 'Acme', title: `Backend Engineer ${n}`, location, url: `https://example.com/job/${n}`,
  rawText, roleType: 'backend',
});

before(async () => {
  await pool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE; CREATE SCHEMA ${schema}`);
  await migrate(pool);
  redis = createRedis(config, logger, { maxRetriesPerRequest: 1 });
  queue = createQueue(redis);
  await queue.obliterate({ force: true });
  app = createApp({ config, pool, redis, queue, ai: null, logger, fetchImpl });
  await saveJob(posting(1, 'Docker and PostgreSQL. 2 years of experience'), { pool, ai: null, logger });
  await saveJob(posting(2, 'Docker, Redis and PostgreSQL', 'Austin, TX'), { pool, ai: null, logger });
});

after(async () => {
  await queue.obliterate({ force: true });
  await queue.close();
  redis.disconnect();
  await pool.query(`DROP SCHEMA ${schema} CASCADE`);
  await pool.end();
});

test('migrations are repeatable and keep data', async () => {
  assert.deepEqual(await migrate(pool), []);
  const { rows } = await pool.query('SELECT count(*)::int AS n FROM jobs');
  assert.equal(rows[0].n, 2);
});

test('market data is computed from postings and honours filters', async () => {
  const all = await request(app).get('/api/market-data?role=backend').expect(200);
  assert.equal(all.body.totalJobs, 2);
  assert.equal(all.body.demand.find((d) => d.name === 'Redis').percentage, 50);
  const india = await request(app).get('/api/market-data?role=backend&location=India&experience=1-3').expect(200);
  assert.equal(india.body.totalJobs, 1);
});

test('graph and companies come from the same postings', async () => {
  const graph = await request(app).get('/api/skills-graph').expect(200);
  assert.ok(graph.body.links.some((l) => l.source === 'Docker' && l.target === 'PostgreSQL'));
  const companies = await request(app).get('/api/companies').expect(200);
  assert.equal(companies.body[0].name, 'Acme');
  assert.equal(companies.body[0].openings, 2);
});

test('curated content loads', async () => {
  assert.ok((await request(app).get('/api/projects').expect(200)).body.length >= 2);
  assert.ok((await request(app).get('/api/questions').expect(200)).body.length >= 4);
});

test('resume analysis and advisor', async () => {
  const resume = await request(app).post('/api/analyze-resume').send({ resumeText: 'Docker' }).expect(200);
  assert.deepEqual(resume.body.matchedSkills, ['Docker']);
  const advice = await request(app).post('/api/advisor').send({ message: 'What next?' }).expect(200);
  assert.equal(advice.body.source, 'summary');
  assert.match(advice.body.text, /2 matching postings/);
});

test('rejects invalid input without leaking details', async () => {
  await request(app).get('/api/market-data?role=admin').expect(400);
  await request(app).post('/api/analyze-resume').send({ resumeText: 42 }).expect(400);
  await request(app).post('/api/advisor').set('content-type', 'application/json').send('{bad').expect(400);
  await request(app).post('/api/advisor').send({ message: 'x'.repeat(1001) }).expect(400);
});

test('scrape trigger needs the admin token and reports failed boards', async () => {
  await request(app).post('/api/admin/scrape').expect(401);
  await request(app).post('/api/admin/scrape').set('authorization', 'Bearer nope').expect(401);
  const res = await request(app).post('/api/admin/scrape').set('authorization', `Bearer ${TOKEN}`).expect(202);
  assert.deepEqual(res.body, { queued: 1, failedBoards: ['broken'] });
});

test('health endpoints and security headers', async () => {
  const res = await request(app).get('/readyz').expect(200);
  assert.deepEqual(res.body, { postgres: 'ok', redis: 'ok' });
  assert.ok(res.headers['content-security-policy']);
  assert.equal(res.headers['access-control-allow-origin'], undefined);
});

test('upgrades a database created by the old schema and drops mock rows', async () => {
  const old = 'skilllens_upgrade';
  await pool.query(`DROP SCHEMA IF EXISTS ${old} CASCADE; CREATE SCHEMA ${old}`);
  const upgrade = new pg.Pool({ ...pool.options, options: `-c search_path=${old}` });
  try {
    await upgrade.query(await readFile(new URL('./fixtures/legacy-schema.sql', import.meta.url), 'utf8'));
    await upgrade.query(`INSERT INTO jobs (company,title,location,experience_required,url) VALUES
      ('A','t','l',1,'https://boards.greenhouse.io/vercel/jobs/mock-backend-101'),
      ('B','t','l',1,'https://example.com/real')`);
    await migrate(upgrade);
    const jobs = await upgrade.query('SELECT company FROM jobs');
    assert.deepEqual(jobs.rows, [{ company: 'B' }]);
    const projects = await upgrade.query('SELECT count(*)::int AS n FROM projects');
    assert.equal(projects.rows[0].n, 5);
  } finally {
    await upgrade.end();
    await pool.query(`DROP SCHEMA ${old} CASCADE`);
  }
});

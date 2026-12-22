import { timingSafeEqual, createHash } from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { getDemand, getSkillGraph, getCompanies } from '../lib/market.js';
import { matchResume } from '../lib/skills.js';
import { enqueueBoards } from '../lib/ingest.js';

const role = z.enum(['backend', 'frontend', 'fullstack']).default('backend');
const filters = z.object({
  role,
  experience: z.enum(['any', '0-1', '1-3', '3-5', '5+']).default('any'),
  location: z.enum(['all', 'India', 'US', 'Remote']).default('all'),
});
const resumeBody = filters.extend({ resumeText: z.string().trim().min(1).max(50000) });
const advisorBody = filters.extend({
  message: z.string().trim().min(1).max(1000),
  missingSkills: z.array(z.string().max(50)).max(30).default([]),
});

const limiter = (limit, windowMs = 60000) =>
  rateLimit({ windowMs, limit, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many requests' } });

const digest = (value) => createHash('sha256').update(value).digest();

export function requireAdmin(token) {
  return (req, res, next) => {
    if (!token) return res.status(404).json({ error: 'Not found' });
    const given = (req.get('authorization') ?? '').replace(/^Bearer /, '');
    if (!timingSafeEqual(digest(given), digest(token))) return res.status(401).json({ error: 'Unauthorized' });
    next();
  };
}

function fallbackAdvice({ totalJobs, demand }, missingSkills) {
  if (!totalJobs) {
    return 'There are no ingested job postings for this role and filter yet, so I have no market data to base advice on.';
  }
  const list = demand.slice(0, 5).map((s) => `- **${s.name}**: ${s.percentage}% of postings`).join('\n');
  const next = missingSkills.length
    ? `\n\nFrom your resume analysis, start with: **${missingSkills.slice(0, 3).join('**, **')}**.`
    : '\n\nAnalyze your resume to see which of these you are missing.';
  return `Across ${totalJobs} matching postings, the most requested skills are:\n\n${list || '- none detected'}${next}`;
}

export function apiRouter({ config, pool, queue, ai, logger, fetchImpl }) {
  const router = Router();
  const maxAge = config.JOB_MAX_AGE_DAYS;
  router.use(limiter(120));

  router.get('/market-data', async (req, res) => {
    res.json(await getDemand(pool, filters.parse(req.query), maxAge));
  });

  router.get('/skills-graph', async (req, res) => {
    res.json(await getSkillGraph(pool, filters.parse(req.query), maxAge));
  });

  router.get('/companies', async (req, res) => {
    res.json(await getCompanies(pool, filters.parse(req.query), maxAge));
  });

  router.get('/jobs', async (req, res) => {
    const { rows } = await pool.query(
      `SELECT id, company, title, location, url, last_seen_at AS "lastSeenAt",
              role_inferred AS "roleInferred"
       FROM jobs WHERE role_type = $1 AND last_seen_at > now() - make_interval(days => $2)
       ORDER BY last_seen_at DESC, id DESC LIMIT 5`,
      [role.parse(req.query.role), maxAge],
    );
    res.json(rows);
  });

  router.get('/status', async (req, res) => {
    const { rows } = await pool.query(
      `SELECT count(*)::int AS "totalJobs", max(last_seen_at) AS "lastIngestedAt"
       FROM jobs WHERE last_seen_at > now() - make_interval(days => $1)`,
      [maxAge],
    );
    res.json({ ...rows[0], aiEnabled: Boolean(ai) });
  });

  router.get('/projects', async (req, res) => {
    const { rows } = await pool.query(
      'SELECT title, description, requirements, architecture FROM projects WHERE role_type = $1 ORDER BY id',
      [role.parse(req.query.role)],
    );
    res.json(rows);
  });

  router.get('/questions', async (req, res) => {
    const { rows } = await pool.query(
      'SELECT question AS q, answer AS a FROM interview_questions WHERE role_type = $1 ORDER BY id',
      [role.parse(req.query.role)],
    );
    res.json(rows);
  });

  router.post('/analyze-resume', limiter(20), async (req, res) => {
    const { resumeText, ...filter } = resumeBody.parse(req.body ?? {});
    const { demand, totalJobs } = await getDemand(pool, filter, maxAge);
    res.json({ totalJobs, ...matchResume(resumeText, demand.map((s) => s.name)) });
  });

  router.post('/advisor', limiter(10), async (req, res) => {
    const { message, missingSkills, ...filter } = advisorBody.parse(req.body ?? {});
    const market = await getDemand(pool, filter, maxAge);
    if (ai) {
      const context = JSON.stringify({
        ...filter,
        resumeGaps: missingSkills,
        matchingPostings: market.totalJobs,
        topSkills: market.demand.map((s) => ({ skill: s.name, percentOfPostings: s.percentage })),
      });
      try {
        return res.json({ text: await ai.advise({ message, context }), source: 'ai' });
      } catch (err) {
        req.log.warn({ err: err.message }, 'Advisor model call failed');
      }
    }
    res.json({ text: fallbackAdvice(market, missingSkills), source: 'summary' });
  });

  router.post('/admin/scrape', limiter(5), requireAdmin(config.ADMIN_TOKEN), async (req, res) => {
    res.status(202).json(await enqueueBoards({ config, queue, logger, fetchImpl }));
  });

  return router;
}

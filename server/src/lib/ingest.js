import { createHash } from 'node:crypto';
import { fetchBoard, classifyLocation } from './greenhouse.js';
import { extractSkills, extractExperience, canonicalSkill, SKILLS_VERSION } from './skills.js';

/** Queues every relevant posting. A failing board is logged and skipped, never faked. */
export async function enqueueBoards({ config, queue, logger, fetchImpl }) {
  let queued = 0;
  const failedBoards = [];
  for (const board of config.boards) {
    try {
      const jobs = await fetchBoard(board, { fetchImpl });
      for (const job of jobs) {
        await queue.add('ingest', job, { jobId: job.sourceId });
      }
      queued += jobs.length;
      logger.info({ board, count: jobs.length }, 'Queued postings');
    } catch (err) {
      failedBoards.push(board);
      logger.warn({ board, err: err.message }, 'Board fetch failed');
    }
  }
  return { queued, failedBoards };
}

async function parsePosting(text, ai, logger) {
  if (ai) {
    try {
      const parsed = await ai.parseJob(text);
      return {
        experience: parsed.experience,
        skills: parsed.skills.map((s) => canonicalSkill(s.name, s.category)),
      };
    } catch (err) {
      logger.warn({ err: err.message }, 'AI parsing failed, using keyword extraction');
    }
  }
  return { experience: extractExperience(text), skills: extractSkills(text) };
}

export async function saveJob(job, { pool, ai, logger }) {
  const { region, isRemote } = classifyLocation(job.location);
  const inferred = Boolean(job.roleInferred);
  // Classification is part of the hash so that rule changes reach stored rows.
  const hash = createHash('sha256')
    .update([SKILLS_VERSION, job.title, job.location, job.roleType, inferred, region, isRemote, job.rawText].join('\n'))
    .digest('hex');

  // Unchanged postings only need their timestamp refreshed (no repeat AI call).
  const unchanged = await pool.query(
    'UPDATE jobs SET last_seen_at = now() WHERE url = $1 AND content_hash = $2 RETURNING id',
    [job.url, hash],
  );
  if (unchanged.rowCount) return unchanged.rows[0].id;

  const { experience, skills } = await parsePosting(job.rawText, ai, logger);
  // An employer naming its own product ("Grafana" at Grafana Labs) is not a skill requirement.
  const ownName = new RegExp(`\\b${job.company.split(' ')[0]}\\b`, 'i');
  const unique = new Map(skills.filter((s) => s.name && !ownName.test(s.name)).map((s) => [s.name, s]));

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO jobs (company, title, location, experience_required, url, role_type, region, is_remote, content_hash, role_inferred)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (url) DO UPDATE SET
         title = EXCLUDED.title, location = EXCLUDED.location,
         experience_required = EXCLUDED.experience_required, role_type = EXCLUDED.role_type, role_inferred = EXCLUDED.role_inferred,
         region = EXCLUDED.region, is_remote = EXCLUDED.is_remote,
         content_hash = EXCLUDED.content_hash, last_seen_at = now()
       RETURNING id`,
      [job.company, job.title, job.location, experience, job.url, job.roleType, region, isRemote, hash, inferred],
    );
    const id = rows[0].id;
    await client.query('DELETE FROM job_skills WHERE job_id = $1', [id]);
    for (const skill of unique.values()) {
      await client.query('INSERT INTO job_skills (job_id, skill_name, category) VALUES ($1, $2, $3)',
        [id, skill.name, skill.category]);
    }
    await client.query('COMMIT');
    return id;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

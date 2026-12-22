// Read queries. Every number returned here comes from ingested postings.
const EXPERIENCE_RANGES = { '0-1': [0, 1], '1-3': [1, 3], '3-5': [3, 5], '5+': [5, 99] };

export function jobFilter({ role, experience = 'any', location = 'all' }, maxAgeDays) {
  const params = [role, maxAgeDays];
  const where = ['j.role_type = $1', 'j.last_seen_at > now() - make_interval(days => $2)'];
  const range = EXPERIENCE_RANGES[experience];
  if (range) {
    params.push(...range);
    where.push(`j.experience_required BETWEEN $${params.length - 1} AND $${params.length}`);
  }
  if (location === 'Remote') {
    where.push('j.is_remote');
  } else if (location !== 'all') {
    params.push(location);
    where.push(`j.region = $${params.length}`);
  }
  return { sql: where.join(' AND '), params };
}

export async function getDemand(pool, filters, maxAgeDays) {
  const { sql, params } = jobFilter(filters, maxAgeDays);
  const total = await pool.query(`SELECT count(*)::int AS n, max(j.last_seen_at) AS updated FROM jobs j WHERE ${sql}`, params);
  const { n: totalJobs, updated } = total.rows[0];
  if (!totalJobs) return { totalJobs: 0, updatedAt: null, demand: [] };
  const { rows } = await pool.query(
    `SELECT js.skill_name AS name, min(js.category) AS category, count(*)::int AS count
     FROM job_skills js JOIN jobs j ON j.id = js.job_id
     WHERE ${sql}
     GROUP BY js.skill_name
     ORDER BY count DESC, name
     LIMIT 15`,
    params,
  );
  return {
    totalJobs,
    updatedAt: updated,
    demand: rows.map((r) => ({ ...r, percentage: Math.round((r.count * 100) / totalJobs) })),
  };
}

export async function getSkillGraph(pool, filters, maxAgeDays) {
  const { demand, totalJobs } = await getDemand(pool, filters, maxAgeDays);
  const top = demand.slice(0, 12);
  if (!top.length) return { totalJobs, nodes: [], links: [] };

  const { sql, params } = jobFilter(filters, maxAgeDays);
  params.push(top.map((s) => s.name));
  const names = `$${params.length}`;
  const { rows } = await pool.query(
    `SELECT a.skill_name AS source, b.skill_name AS target, count(*)::int AS count
     FROM job_skills a
     JOIN job_skills b ON a.job_id = b.job_id AND a.skill_name < b.skill_name
     JOIN jobs j ON j.id = a.job_id
     WHERE ${sql} AND a.skill_name = ANY(${names}) AND b.skill_name = ANY(${names})
     GROUP BY 1, 2`,
    params,
  );
  const counts = new Map(top.map((s) => [s.name, s.count]));
  return {
    totalJobs,
    nodes: top.map((s, i) => {
      const angle = (i / top.length) * 2 * Math.PI;
      return {
        id: s.name,
        label: s.name,
        category: s.category,
        percentage: s.percentage,
        x: 350 + Math.round(230 * Math.cos(angle)),
        y: 240 + Math.round(180 * Math.sin(angle)),
      };
    }),
    // Link skills that appear together in at least half the postings of the rarer one.
    links: rows.filter((r) => r.count >= Math.max(2, Math.min(counts.get(r.source), counts.get(r.target)) / 2)),
  };
}

export async function getCompanies(pool, filters, maxAgeDays) {
  const { sql, params } = jobFilter(filters, maxAgeDays);
  const { rows } = await pool.query(
    `WITH matching AS (SELECT j.id, j.company FROM jobs j WHERE ${sql}),
     totals AS (SELECT company, count(*)::int AS jobs FROM matching GROUP BY company),
     ranked AS (
       SELECT m.company, js.skill_name,
              row_number() OVER (PARTITION BY m.company ORDER BY count(*) DESC, js.skill_name) AS rank
       FROM matching m JOIN job_skills js ON js.job_id = m.id
       GROUP BY m.company, js.skill_name)
     SELECT t.company AS name, t.jobs AS "openings",
            array_remove(array_agg(r.skill_name ORDER BY r.rank), NULL) AS stack
     FROM totals t LEFT JOIN ranked r ON r.company = t.company AND r.rank <= 8
     GROUP BY t.company, t.jobs
     ORDER BY t.jobs DESC, t.company
     LIMIT 12`,
    params,
  );
  return rows;
}

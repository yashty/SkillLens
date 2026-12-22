import { extractSkills } from './skills.js';

const ENTITIES = { '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ', '&amp;': '&' };

// Greenhouse returns entity-escaped HTML: decode first, then drop the tags.
export const htmlToText = (html = '') =>
  html
    .replace(/&(lt|gt|quot|#39|nbsp|amp);/g, (e) => ENTITIES[e])
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(lt|gt|quot|#39|nbsp|amp);/g, (e) => ENTITIES[e])
    .replace(/\s+/g, ' ')
    .trim();

// Board slugs whose company name is not just the capitalised slug.
const COMPANY_NAMES = { gitlab: 'GitLab', grafanalabs: 'Grafana Labs', mongodb: 'MongoDB' };

export function classifyRole(title) {
  const t = title.toLowerCase();
  if (!/engineer|developer/.test(t)) return null;
  if (/full[\s-]?stack/.test(t)) return 'fullstack';
  if (/front[\s-]?end/.test(t)) return 'frontend';
  if (/back[\s-]?end/.test(t)) return 'backend';
  return null;
}

const GENERIC_TITLE = /\bsoftware (development )?(engineer|developer)\b/i;
// Generic titles that name a different speciality are not web roles.
const OTHER_SPECIALITY =
  /manager|director|machine learning|\b(ML|AI|iOS|SDET|QA)\b|\bdata\b|security|mobile|android|embedded|firmware|hardware|c\+\+|\btest\b/i;
const FRONTEND_SKILLS = new Set(['React', 'Next.js', 'Vue', 'Angular', 'Redux', 'Zustand', 'Tailwind CSS', 'Webpack', 'Vite']);
const BACKEND_SKILLS = new Set([
  'Node.js', 'Express', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Kafka', 'gRPC', 'Java', 'Go', 'Ruby', 'Python', 'Rust',
]);

/** Role for a plain "Software Engineer" title, judged from the description. Null when unclear. */
export function inferRole(title, description) {
  if (!GENERIC_TITLE.test(title) || OTHER_SPECIALITY.test(title)) return null;
  const skills = extractSkills(description).map((s) => s.name);
  const front = skills.filter((s) => FRONTEND_SKILLS.has(s)).length;
  const back = skills.filter((s) => BACKEND_SKILLS.has(s)).length;
  if (front >= 1 && back >= 2) return 'fullstack';
  if (back >= 2 && front === 0) return 'backend';
  if (front >= 2 && back === 0) return 'frontend';
  return null;
}

export function classifyLocation(location) {
  const isRemote = /\bremote\b/i.test(location);
  let region = 'Other';
  if (/\b(india|bengaluru|bangalore|hyderabad|pune|mumbai|delhi|gurgaon|gurugram|noida|chennai)\b/i.test(location)) {
    region = 'India';
  } else if (/\bUS\b|\bUSA\b|\bU\.S\./.test(location) ||
    /united states|san francisco|mountain view|california|washington|new york|\bNYC\b|seattle|austin|boston|chicago|denver|, (CA|NY|WA|TX|MA|IL|CO)\b/i.test(location)) {
    region = 'US';
  }
  return { region, isRemote };
}

export async function fetchBoard(board, { fetchImpl = fetch } = {}) {
  const res = await fetchImpl(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs?content=true`, {
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Greenhouse board "${board}" returned HTTP ${res.status}`);
  const body = await res.json();
  if (!Array.isArray(body?.jobs)) throw new Error(`Unexpected response from Greenhouse board "${board}"`);

  return body.jobs.flatMap((job) => {
    const title = job.title ?? '';
    const rawText = htmlToText(job.content).slice(0, 30000);
    const stated = classifyRole(title);
    const roleType = stated ?? inferRole(title, rawText);
    if (!roleType || !/^https:\/\//.test(job.absolute_url ?? '')) return [];
    return [{
      sourceId: `greenhouse-${board}-${job.id}`,
      company: (COMPANY_NAMES[board] ?? board.charAt(0).toUpperCase() + board.slice(1)).slice(0, 150),
      title: job.title.slice(0, 200),
      location: (job.location?.name || 'Unspecified').slice(0, 100),
      url: job.absolute_url,
      rawText,
      roleType,
      roleInferred: !stated,
    }];
  });
}

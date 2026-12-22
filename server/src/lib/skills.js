// Single source of truth for skill detection, used for job ads and resumes.
const SKILLS = [
  ['Node.js', 'Runtime', /\bnode(\.js|js)\b|\bNode\b/],
  ['Express', 'Frameworks', /\bexpress\.js\b|\bexpressjs\b|\bExpress\b(?= *(,|\/|\)|\.|APIs?\b|and\b|$))/m],
  ['Docker', 'DevOps', /\bdocker(ized|ised|ize|ise|file)?\b/i],
  ['AWS', 'Cloud', /\baws\b|\bamazon web services\b|\bEC2\b|\bFargate\b/i],
  ['GCP', 'Cloud', /\bgcp\b|\bgoogle cloud\b/i],
  ['Azure', 'Cloud', /\bazure\b/i],
  ['Redis', 'Databases', /\bredis\b/i],
  ['PostgreSQL', 'Databases', /\bpostgres(ql)?\b/i],
  ['MySQL', 'Databases', /\bmysql\b/i],
  ['MongoDB', 'Databases', /\bmongo(db)?\b/i],
  ['Kafka', 'Messaging', /\bkafka\b/i],
  ['Kubernetes', 'DevOps', /\bkubernetes\b|\bk8s\b/i],
  ['Terraform', 'DevOps', /\bterraform\b/i],
  ['GraphQL', 'APIs', /\bgraphql\b/i],
  ['gRPC', 'APIs', /\bgrpc\b/i],
  ['React', 'UI Frameworks', /\bReact(\.js|JS)?\b|\breactjs\b/],
  ['Next.js', 'UI Frameworks', /\bnext\.js\b|\bnextjs\b/i],
  ['Vue', 'UI Frameworks', /\bvue(\.js|js)?\b/i],
  ['Angular', 'UI Frameworks', /\bangular\b/i],
  ['TypeScript', 'Languages', /\btypescript\b/i],
  ['JavaScript', 'Languages', /\bjavascript\b/i],
  ['Python', 'Languages', /\bpython\b/i],
  ['Go', 'Languages', /\bgolang\b|\bGo\b(?= *(,|\/|\)|;|or\b|and\b|$))/m],
  ['Java', 'Languages', /\bjava\b/i],
  ['Rust', 'Languages', /\bRust\b/],
  ['Ruby', 'Languages', /\bruby\b/i],
  ['Tailwind CSS', 'Styling', /\btailwind(css)?\b/i],
  ['Redux', 'State Management', /\bredux\b/i],
  ['Zustand', 'State Management', /\bzustand\b/i],
  ['Jest', 'Testing', /\bjest\b/i],
  ['Playwright', 'Testing', /\bplaywright\b/i],
  ['Cypress', 'Testing', /\bcypress\b/i],
  ['Vite', 'Build Tools', /\bvite\b/i],
  ['Webpack', 'Build Tools', /\bwebpack\b/i],
  ['C++', 'Languages', /(?<!\w)C\+\+(?!\w)/],
  ['Scala', 'Languages', /\bScala\b/],
  ['Kotlin', 'Languages', /\bkotlin\b/i],
  ['Swift', 'Languages', /\bSwift\b/],
  ['SQL', 'Languages', /\bSQL\b/],
  ['Rails', 'Frameworks', /\bRails\b/],
  // "Spring" alone is usually the season.
  ['Spring', 'Frameworks', /\bSpring (Boot|Framework|Cloud|MVC)\b|\bJava[/, ]+Spring\b/],
  ['HTML', 'Web', /\bHTML5?\b/],
  ['CSS', 'Web', /\bCSS3?\b/],
  ['REST APIs', 'APIs', /\bRESTful\b|\bREST\b/],
  ['OAuth', 'Security', /\boauth2?\b/i],
  ['SAML', 'Security', /\bSAML\b/],
  ['Distributed Systems', 'Concepts', /\bdistributed (systems?|computing)\b/i],
  ['Microservices', 'Concepts', /\bmicro-?services?\b/i],
  ['Observability', 'Concepts', /\bobservability\b/i],
  ['CI/CD', 'DevOps', /\bCI\s?\/\s?CD\b|\bcontinuous (integration|delivery|deployment)\b/i],
  ['Linux', 'DevOps', /\blinux\b/i],
  ['Helm', 'DevOps', /\bHelm\b/],
  ['Prometheus', 'Observability', /\bprometheus\b/i],
  ['Grafana', 'Observability', /\bgrafana\b/i],
  ['Datadog', 'Observability', /\bdatadog\b/i],
  ['Elasticsearch', 'Databases', /\belastic ?search\b/i],
  ['DynamoDB', 'Databases', /\bdynamo ?db\b/i],
  ['Cassandra', 'Databases', /\bcassandra\b/i],
  ['ClickHouse', 'Databases', /\bclickhouse\b/i],
  ['BigQuery', 'Data', /\bbigquery\b/i],
  ['Spark', 'Data', /\bApache Spark\b|\bSpark\b(?= *(,|\/|\)|SQL\b|Streaming\b|and\b|or\b))/],
  ['Airflow', 'Data', /\bairflow\b/i],
];

// Changes whenever the list does, so stored postings get re-read.
export const SKILLS_VERSION = SKILLS.map(([name, , pattern]) => `${name}:${pattern}`).join('|');

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function extractSkills(text) {
  return SKILLS.filter(([, , pattern]) => pattern.test(text)).map(([name, category]) => ({ name, category }));
}

/** Maps a free-form skill name (e.g. from an LLM) onto the canonical spelling. */
export function canonicalSkill(name, category = 'Other') {
  const trimmed = String(name).trim();
  const known = SKILLS.find(([canonical, , pattern]) => {
    if (canonical.toLowerCase() === trimmed.toLowerCase()) return true;
    const match = trimmed.match(pattern);
    return match !== null && match[0].length === trimmed.length;
  });
  if (known) return { name: known[0], category: known[1] };
  return { name: trimmed.slice(0, 50), category: String(category || 'Other').slice(0, 50) };
}

export function matchResume(resumeText, demandedSkills) {
  const found = new Set(extractSkills(resumeText).map((s) => s.name));
  const mentions = (skill) =>
    found.has(skill) ||
    // Short names such as "Go" are too ambiguous for a plain text search.
    (skill.length > 3 && new RegExp(`(?<![\\w])${escapeRegExp(skill)}(?![\\w])`, 'i').test(resumeText));

  const matchedSkills = demandedSkills.filter(mentions);
  const missingSkills = demandedSkills.filter((s) => !mentions(s));
  const score = demandedSkills.length ? Math.round((matchedSkills.length / demandedSkills.length) * 100) : 0;
  return { score, matchedSkills, missingSkills };
}

export function extractExperience(text) {
  const match = text.match(
    /(\d{1,2})\s*(?:\+|(?:-|–|to)\s*\d{1,2}\+?)?\s*years?['’]?\s+(?:of\s+)?(?:[\w-]+\s+){0,3}?experience/i,
  );
  if (!match) return null;
  const years = Number(match[1]);
  return years <= 20 ? years : null;
}

import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { query, getClient } from './db.js';
import dotenv from 'dotenv';

dotenv.config();

const connection = new IORedis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

// Setup Gemini Client if Key is present
let geminiModel = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
  try {
    const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    geminiModel = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
    console.log('[WORKER] Gemini AI parser initialized successfully.');
  } catch (err) {
    console.error('[WORKER] Failed to initialize Gemini API client:', err.message);
  }
} else {
  console.log('[WORKER] Gemini API key not found. Using local keyword regex extraction engine.');
}

// Local Keyword Extractor (Fallback)
const TECH_KEYWORDS = [
  { name: 'Node.js', match: /\b(node|node\.js)\b/i, category: 'Core Runtime' },
  { name: 'Express', match: /\b(express|express\.js)\b/i, category: 'Frameworks' },
  { name: 'Docker', match: /\b(docker|container)\b/i, category: 'DevOps & Containers' },
  { name: 'AWS Cloud', match: /\b(aws|amazon\s+web\s+services|ec2|ecs|s3|fargate)\b/i, category: 'Cloud Providers' },
  { name: 'Redis', match: /\b(redis|caching)\b/i, category: 'Caching & Databases' },
  { name: 'PostgreSQL', match: /\b(postgres|postgresql)\b/i, category: 'Databases' },
  { name: 'Kafka', match: /\b(kafka|message\s+queue|pub\/sub)\b/i, category: 'Messaging & Queues' },
  { name: 'Kubernetes', match: /\b(kubernetes|k8s|helm)\b/i, category: 'DevOps & Containers' },
  { name: 'GraphQL', match: /\b(graphql)\b/i, category: 'API Architectures' },
  { name: 'Terraform', match: /\b(terraform|iac)\b/i, category: 'IaC' },
  { name: 'MongoDB', match: /\b(mongo|mongodb)\b/i, category: 'Databases' },
  { name: 'React', match: /\b(react|react\.js)\b/i, category: 'Core UI Frameworks' },
  { name: 'TypeScript', match: /\b(typescript|ts)\b/i, category: 'Languages' },
  { name: 'Next.js', match: /\b(next|next\.js)\b/i, category: 'Core UI Frameworks' },
  { name: 'Tailwind CSS', match: /\b(tailwind|tailwindcss)\b/i, category: 'Styling' },
  { name: 'Zustand', match: /\b(zustand|redux|recoil)\b/i, category: 'State Management' },
  { name: 'Jest & RTL', match: /\b(jest|rtl|testing\s+library|mocha|cypress)\b/i, category: 'Testing' },
  { name: 'Vite', match: /\b(vite|vitest)\b/i, category: 'Build Tools' },
  { name: 'Webpack', match: /\b(webpack|gulp)\b/i, category: 'Build Tools' },
  { name: 'Go', match: /\b(go|golang)\b/i, category: 'Languages' },
  { name: 'Java', match: /\b(java|spring)\b/i, category: 'Languages' }
];

function extractKeywordsLocal(text) {
  const matched = [];
  TECH_KEYWORDS.forEach(tech => {
    if (tech.match.test(text)) {
      matched.push({ name: tech.name, category: tech.category });
    }
  });
  return matched;
}

function extractExperienceLocal(text) {
  // Regex looking for numbers near "years"
  const expRegex = /(\d+)\s*(?:-|to)?\s*(\d+)?\s*years?(?:\s*of\s*experience)?/i;
  const match = text.match(expRegex);
  if (match) {
    const years = parseInt(match[1], 10);
    return years;
  }
  return 1; // Default fallback to 1 year
}

async function parseJobWithAI(jobText) {
  const prompt = `You are a job parser. Extract technology skills and required years of experience from this job listing.
  Format your response strictly as JSON with keys "experience" (number) and "skills" (array of objects containing "name" and "category").
  Do not return any other text besides the JSON block.
  
  Job text:
  ${jobText}`;

  const response = await geminiModel.generateContent(prompt);
  const text = response.response.text().trim();
  // Strip any markdown fences
  const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
  return JSON.parse(jsonStr);
}

// Ingestion Worker
const worker = new Worker('job-ingestion', async (job) => {
  const { company, title, location, url, rawText, roleType } = job.data;
  console.log(`[WORKER] Parsing job: "${title}" at ${company}...`);

  let parsedSkills = [];
  let experience = 1;

  if (geminiModel) {
    try {
      const parsed = await parseJobWithAI(rawText);
      experience = parsed.experience || 1;
      parsedSkills = parsed.skills || [];
      console.log(`[WORKER] Gemini parsed: ${parsedSkills.length} skills, ${experience} yrs exp.`);
    } catch (err) {
      console.warn('[WORKER] Gemini parsing failed, falling back to local extractor:', err.message);
      parsedSkills = extractKeywordsLocal(rawText);
      experience = extractExperienceLocal(rawText);
    }
  } else {
    parsedSkills = extractKeywordsLocal(rawText);
    experience = extractExperienceLocal(rawText);
  }

  // Save to Postgres Database (using Transaction)
  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Insert job details
    const insertJobQuery = `
      INSERT INTO jobs (company, title, location, experience_required, url, role_type)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (url) DO UPDATE 
      SET title = EXCLUDED.title, experience_required = EXCLUDED.experience_required
      RETURNING id;
    `;
    const res = await client.query(insertJobQuery, [company, title, location, experience, url, roleType]);
    const jobId = res.rows[0].id;

    // Delete existing mapped skills for this job in case of updates
    await client.query('DELETE FROM job_skills WHERE job_id = $1', [jobId]);

    // Insert new mapped skills
    if (parsedSkills.length > 0) {
      for (const skill of parsedSkills) {
        const insertSkillQuery = `
          INSERT INTO job_skills (job_id, skill_name, category)
          VALUES ($1, $2, $3)
          ON CONFLICT DO NOTHING;
        `;
        // Handle both structure versions
        const skillName = typeof skill === 'string' ? skill : skill.name;
        const category = skill.category || 'Other';
        await client.query(insertSkillQuery, [jobId, skillName, category]);
      }
    }

    await client.query('COMMIT');
    console.log(`[WORKER] Successfully saved job #${jobId} to PostgreSQL database.`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(`[WORKER] Failed to save job to DB:`, error.message);
    throw error;
  } finally {
    client.release();
  }
}, { connection });

worker.on('failed', (job, err) => {
  console.error(`[WORKER] Job ${job?.id} failed:`, err.message);
});

console.log('[WORKER] Job Ingestion Worker active. Listening for Redis queue tasks...');
export default worker;

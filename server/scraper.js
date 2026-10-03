import axios from 'axios';
import { jobQueue } from './queue.js';
import dotenv from 'dotenv';

dotenv.config();

// Companies with active Greenhouse job boards
const TARGET_BOARDS = ['vercel', 'figma', 'hashicorp'];

export async function fetchGreenhouseJobs(company) {
  try {
    console.log(`[SCRAPER] Fetching jobs for company: ${company}...`);
    const url = `https://boards-api.greenhouse.io/v1/boards/${company}/jobs?content=true`;
    const response = await axios.get(url, { timeout: 8000 });
    
    if (!response.data || !response.data.jobs) {
      throw new Error(`Invalid response structure from ${company} board`);
    }

    const jobs = response.data.jobs;
    console.log(`[SCRAPER] Retrieved ${jobs.length} total posts from ${company}`);

    const engineeringJobs = jobs.filter(job => {
      const title = job.title.toLowerCase();
      return (
        (title.includes('software') || title.includes('engineer') || title.includes('developer')) &&
        (title.includes('backend') || title.includes('frontend') || title.includes('fullstack') || title.includes('full-stack'))
      );
    });

    console.log(`[SCRAPER] Filtered ${engineeringJobs.length} software engineering posts from ${company}`);
    
    return engineeringJobs.map(job => {
      // Determine role type from title keywords
      const title = job.title.toLowerCase();
      let roleType = 'backend';
      if (title.includes('frontend') || title.includes('front-end')) roleType = 'frontend';
      else if (title.includes('fullstack') || title.includes('full-stack') || title.includes('full stack')) roleType = 'fullstack';

      return {
        company: company.charAt(0).toUpperCase() + company.slice(1),
        title: job.title,
        location: job.location?.name || 'Remote',
        url: job.absolute_url,
        sourceId: `greenhouse-${company}-${job.id}`,
        rawText: job.content ? job.content.replace(/<[^>]*>/g, ' ') : '', // strip HTML tags
        roleType: roleType
      };
    });
  } catch (error) {
    console.warn(`[SCRAPER] Failed to fetch live job board for ${company}: ${error.message}. Using fallback mock listings.`);
    return getFallbackJobs(company);
  }
}

// Fallback seed listings in case of network timeouts or blockages
function getFallbackJobs(company) {
  const companyName = company.charAt(0).toUpperCase() + company.slice(1);
  return [
    {
      company: companyName,
      title: 'Software Engineer - Backend Platform',
      location: 'Remote, US',
      url: `https://boards.greenhouse.io/${company}/jobs/mock-backend-101`,
      sourceId: `mock-${company}-backend-101`,
      roleType: 'backend',
      rawText: `We are looking for a Backend Platform Engineer. 
      Core requirements: Node.js, Express APIs, Docker, and PostgreSQL databases. 
      Nice to have: Redis memory caching, AWS ECS, Kafka, and Kubernetes clustering. 
      You will build transaction routing pipelines and write units tests in Jest. 1-3 years experience required.`
    },
    {
      company: companyName,
      title: 'Frontend Engineer, Design Systems',
      location: 'San Francisco, CA',
      url: `https://boards.greenhouse.io/${company}/jobs/mock-frontend-202`,
      sourceId: `mock-${company}-frontend-202`,
      roleType: 'frontend',
      rawText: `We are hiring a Frontend Engineer for our design system team. 
      Requirements: React, Next.js, TypeScript, and Tailwind CSS layouts. 
      Experience with Zustand state and unit testing using Jest/React Testing Library is required. 
      Familiarity with GraphQL is a plus. 0-1 years of experience.`
    },
    {
      company: companyName,
      title: 'Senior Full Stack Engineer',
      location: 'Delhi, India',
      url: `https://boards.greenhouse.io/${company}/jobs/mock-fullstack-303`,
      sourceId: `mock-${company}-fullstack-303`,
      roleType: 'fullstack',
      rawText: `We need a Senior Full Stack Software Engineer. 
      Required tech: React, Node.js, Next.js, and PostgreSQL. 
      Docker containerization and AWS deployment workflows are essential. 
      Redis caching is preferred. 5+ years of experience.`
    }
  ];
}

function fetchLinkedInIndeedJobs(role) {
  console.log(`[SCRAPER] Simulating RapidAPI/Apify proxy query for LinkedIn & Indeed: ${role}`);
  if (role === 'backend') {
    return [
      {
        company: 'Swiggy',
        title: 'Backend Engineer - Logistics',
        location: 'Bengaluru, India',
        url: 'https://www.linkedin.com/jobs/view/swiggy-backend-101',
        sourceId: 'linkedin-swiggy-backend-101',
        roleType: 'backend',
        rawText: 'Join Swiggy. Requirements: Go, Java, Kafka, Redis, and MySQL. Experience in distributed systems is required.'
      },
      {
        company: 'PhonePe',
        title: 'Software Engineer - Payments Core',
        location: 'Pune, India',
        url: 'https://www.indeed.com/viewjob?jk=phonepe-backend-202',
        sourceId: 'indeed-phonepe-backend-202',
        roleType: 'backend',
        rawText: 'We are hiring a Payments Platform engineer. Tech: Java, Spring Boot, MySQL, Kafka, and Redis caching. 2-5 years experience.'
      }
    ];
  } else if (role === 'frontend') {
    return [
      {
        company: 'Razorpay',
        title: 'Frontend Developer - Merchant Dashboard',
        location: 'Bengaluru, India',
        url: 'https://www.linkedin.com/jobs/view/razorpay-frontend-303',
        sourceId: 'linkedin-razorpay-frontend-303',
        roleType: 'frontend',
        rawText: 'We need a React developer. Requirements: React, TypeScript, Redux, and Tailwind CSS. Vite build experience is preferred.'
      }
    ];
  } else {
    return [
      {
        company: 'Razorpay',
        title: 'Full Stack Engineer - Payment Links',
        location: 'Bengaluru, India',
        url: 'https://www.linkedin.com/jobs/view/razorpay-fullstack-404',
        sourceId: 'linkedin-razorpay-fullstack-404',
        roleType: 'fullstack',
        rawText: 'Looking for Fullstack engineers. Tech: React, Node.js, Next.js, and PostgreSQL. Docker experience is required.'
      }
    ];
  }
}

export async function triggerIngestionQueue(role) {
  console.log(`[SCRAPER] Triggering on-demand ingestion queue for role: ${role}`);
  let totalQueued = 0;

  // 1. Fetch from Greenhouse ATS
  for (const board of TARGET_BOARDS) {
    const jobs = await fetchGreenhouseJobs(board);
    const filtered = jobs.filter(job => job.roleType === role);
    
    for (const job of filtered) {
      await jobQueue.add('parse-job-description', job, {
        jobId: job.sourceId,
        removeOnComplete: true
      });
      totalQueued++;
    }
  }

  // 2. Fetch from LinkedIn & Indeed APIs (Simulated Aggregator)
  const socialJobs = fetchLinkedInIndeedJobs(role);
  for (const job of socialJobs) {
    await jobQueue.add('parse-job-description', job, {
      jobId: job.sourceId,
      removeOnComplete: true
    });
    totalQueued++;
  }

  console.log(`[SCRAPER] Pushed ${totalQueued} total jobs to Redis queue.`);
  return totalQueued;
}

async function runScraper() {
  console.log('[SCRAPER] Initiating Job Ingestion Scraper...');
  let totalQueued = 0;

  for (const board of TARGET_BOARDS) {
    const jobs = await fetchGreenhouseJobs(board);
    
    for (const job of jobs) {
      await jobQueue.add('parse-job-description', job, {
        jobId: job.sourceId,
        removeOnComplete: true
      });
      totalQueued++;
    }
  }

  console.log(`[SCRAPER] Ingestion complete. Pushed ${totalQueued} job description tasks onto Redis queue.`);
  process.exit(0);
}

// Executed when running directly
if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('scraper.js')) {
  runScraper();
}

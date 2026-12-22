ALTER TABLE jobs ALTER COLUMN experience_required DROP NOT NULL;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS region VARCHAR(20) NOT NULL DEFAULT 'Other';
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS is_remote BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS content_hash CHAR(64);
ALTER TABLE jobs ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE INDEX IF NOT EXISTS idx_jobs_role_seen ON jobs (role_type, last_seen_at);
CREATE INDEX IF NOT EXISTS idx_job_skills_name ON job_skills (skill_name);

-- demand_rate held invented percentages; it is no longer read or written.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema = current_schema() AND table_name = 'projects' AND column_name = 'demand_rate') THEN
    ALTER TABLE projects ALTER COLUMN demand_rate DROP NOT NULL;
  END IF;
END $$;

-- Remove the fabricated listings the previous scraper stored as if they were real.
DELETE FROM jobs
WHERE url ~ '^https://boards\.greenhouse\.io/[a-z]+/jobs/mock-'
   OR url IN (
     'https://www.linkedin.com/jobs/view/swiggy-backend-101',
     'https://www.indeed.com/viewjob?jk=phonepe-backend-202',
     'https://www.linkedin.com/jobs/view/razorpay-frontend-303',
     'https://www.linkedin.com/jobs/view/razorpay-fullstack-404'
   );

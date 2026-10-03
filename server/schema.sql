-- PostgreSQL Schema migrations for SkillLens (Production Metadata Extension)

-- Clear existing tables
DROP TABLE IF EXISTS skill_relationships CASCADE;
DROP TABLE IF EXISTS job_skills CASCADE;
DROP TABLE IF EXISTS jobs CASCADE;
DROP TABLE IF EXISTS companies CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS interview_questions CASCADE;

-- Jobs listing table
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    company VARCHAR(150) NOT NULL,
    title VARCHAR(200) NOT NULL,
    location VARCHAR(100) NOT NULL,
    experience_required INT NOT NULL, -- years of experience
    url TEXT UNIQUE NOT NULL,
    salary_avg INT, -- average salary
    role_type VARCHAR(50) DEFAULT 'backend', -- backend, frontend, fullstack
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Skills mapped to jobs
CREATE TABLE job_skills (
    job_id INT REFERENCES jobs(id) ON DELETE CASCADE,
    skill_name VARCHAR(50) NOT NULL,
    category VARCHAR(50),
    PRIMARY KEY (job_id, skill_name)
);

-- Indexing for high-frequency queries
CREATE INDEX idx_jobs_role_exp_loc ON jobs(role_type, experience_required, location);
CREATE INDEX idx_job_skills_name ON job_skills(skill_name);

-- Pre-seed skill graph node links
CREATE TABLE skill_relationships (
    source_skill VARCHAR(50),
    target_skill VARCHAR(50),
    role_type VARCHAR(50),
    PRIMARY KEY (source_skill, target_skill, role_type)
);

-- Target Employer Companies Profile Table
CREATE TABLE companies (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    stack TEXT[] NOT NULL,
    focus TEXT NOT NULL,
    role_type VARCHAR(50) NOT NULL
);

-- Portfolio Project Suggestions Table
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    demand_rate INT NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT[] NOT NULL,
    architecture TEXT NOT NULL,
    role_type VARCHAR(50) NOT NULL
);

-- Interview Question Bank Table
CREATE TABLE interview_questions (
    id SERIAL PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    role_type VARCHAR(50) NOT NULL
);

-- -------------------------------------------------------------
-- SEED DATA
-- -------------------------------------------------------------

-- Seed basic connections for Skill Graph
INSERT INTO skill_relationships (source_skill, target_skill, role_type) VALUES
('Node.js', 'Express', 'backend'),
('Express', 'PostgreSQL', 'backend'),
('Express', 'Redis', 'backend'),
('Node.js', 'Docker', 'backend'),
('Docker', 'Kubernetes', 'backend'),
('Kubernetes', 'AWS Cloud', 'backend'),
('Redis', 'Kafka', 'backend'),
('Node.js', 'AWS Cloud', 'backend'),
('React', 'Next.js', 'frontend'),
('Next.js', 'Zustand', 'frontend'),
('React', 'Tailwind CSS', 'frontend'),
('React', 'TypeScript', 'frontend'),
('React', 'Vite', 'frontend'),
('Next.js', 'TypeScript', 'frontend'),
('React', 'Jest & RTL', 'frontend'),
('React', 'Node.js', 'fullstack'),
('Node.js', 'PostgreSQL', 'fullstack'),
('React', 'Next.js', 'fullstack'),
('Next.js', 'AWS ECS', 'fullstack'),
('Node.js', 'Docker', 'fullstack'),
('Docker', 'AWS ECS', 'fullstack')
ON CONFLICT DO NOTHING;

-- Seed Companies profiles
INSERT INTO companies (name, stack, focus, role_type) VALUES
('Razorpay', ARRAY['Node.js', 'PostgreSQL', 'Redis', 'AWS'], 'API Performance, Payments Security, Database Indexing', 'backend'),
('Swiggy', ARRAY['Go', 'Kafka', 'Redis', 'Kubernetes', 'gRPC'], 'Distributed Systems, Real-time tracking, Microservices concurrency', 'backend'),
('PhonePe', ARRAY['Java', 'Spring Boot', 'Kafka', 'MySQL', 'Redis'], 'High Transaction Throughput, SQL query tuning, Cache coherency', 'backend'),
('Microsoft', ARRAY['C#', 'Azure', 'Docker', 'Redis', 'Microservices'], 'Enterprise Systems, CI/CD pipelines, Cloud Architecture', 'backend'),
('Vercel', ARRAY['Next.js', 'React', 'TypeScript', 'Tailwind CSS'], 'Server Components architecture, Core Web Vitals, Edge rendering', 'frontend'),
('Airbnb', ARRAY['React', 'TypeScript', 'Jest', 'styled-components'], 'Design Systems, Accessibility (a11y), Performance optimizations', 'frontend'),
('Netflix', ARRAY['React', 'Redux', 'GraphQL', 'Node.js'], 'Rich dynamic dashboards, canvas/rendering performance, microfrontends', 'frontend')
ON CONFLICT DO NOTHING;

-- Seed Portfolio Projects
INSERT INTO projects (title, demand_rate, description, requirements, architecture, role_type) VALUES
(
  'High-Scale E-Commerce Backend', 
  82, 
  'A microservice-based e-commerce storefront handling heavy load and catalog management.',
  ARRAY['JWT Auth', 'Redis Caching', 'Kafka Events', 'Docker Containers', 'AWS ECS Deploy', 'PostgreSQL', 'RBAC Security', 'Prometheus Metrics'],
  'Client Gateway -> Node/Express App -> Redis Cache -> PostgreSQL (Write database) | Event Stream -> Kafka Broker -> Analytics Processor',
  'backend'
),
(
  'Real-time Chat & Collaboration Engine',
  74,
  'A WebSockets-powered communications server supporting horizontally scaled clusters.',
  ARRAY['WebSockets', 'Redis Pub/Sub', 'Node.js Cluster', 'MongoDB', 'GitHub Actions CI/CD', 'Docker', 'Testing (Jest)'],
  'Web Client -> WebSocket Gateway -> Node Server Cluster (Synced via Redis Pub/Sub Cache) -> MongoDB Storage',
  'backend'
),
(
  'SaaS Client Performance Analytics Dashboard',
  85,
  'A data-heavy analytical platform featuring responsive grid layouts and animated visualization charts.',
  ARRAY['React Server Components', 'Zustand state', 'SVG Charts', 'TypeScript strict', 'Tailwind CSS', 'Vite build', 'Jest / React Testing Library'],
  'Next.js App Router -> Server Components (Data fetch) -> Client Wrapper -> Zustand (Global View state) -> Canvas/SVG renderers',
  'frontend'
),
(
  'Drag-and-Drop Visual Content Constructor',
  78,
  'A canvas style builder tool for customizing layouts, compiling output, and state undo-redo.',
  ARRAY['TypeScript', 'dnd-kit', 'Tailwind', 'HTML5 Canvas', 'Local Storage persistence', 'E2E Testing (Playwright)'],
  'React Shell -> Context State -> Component Canvas Builder (dnd-kit) -> CSS Compiler -> LocalStorage History Reducer',
  'frontend'
),
(
  'Fullstack Collaborative Workspace SaaS',
  88,
  'A Slack/Notion style team workspace featuring documents collaboration and chat streams.',
  ARRAY['React Client', 'Node WebSocket server', 'Redis Sync', 'PostgreSQL', 'Docker Compose', 'CI/CD pipeline', 'Unit Tests'],
  'Web Client -> WebSocket server (Socket.io) -> Redis adapter (Horizontal sync) -> Postgres DB & S3 File Storage',
  'fullstack'
)
ON CONFLICT DO NOTHING;

-- Seed Interview Questions
INSERT INTO interview_questions (question, answer, role_type) VALUES
(
  'Explain the Node.js Event Loop and concurrency model.',
  'Node.js is single-threaded using an event loop model that offloads I/O tasks to the system kernel or thread pool (libuv) for asynchronous execution. The loop cycles through phases: Timers, Pending Callbacks, Idle/Prepare, Poll, Check (setImmediate), and Close Callbacks.',
  'backend'
),
(
  'Explain Redis caching strategies (Cache-Aside, Write-Through).',
  'Cache-Aside: The application checks the cache first. If a miss occurs, it queries the database, writes the result to the cache, and returns it. Write-Through: Data is written to the cache and database synchronously. Cache-Aside is ideal for read-heavy apps, while Write-Through guarantees cache consistency.',
  'backend'
),
(
  'What is the difference between PUT and PATCH in REST APIs?',
  'PUT replaces the entire resource representation with the payload (idempotent). PATCH applies partial modifications to a resource (can be non-idempotent, though often implemented as such).',
  'backend'
),
(
  'Explain the CAP Theorem and how it applies to databases.',
  'In a distributed data store, you can only guarantee two out of three characteristics: Consistency (all nodes see the same data), Availability (every request receives a response), and Partition Tolerance (system continues working despite packet loss). For instance, PostgreSQL is Consistency+Availability (CA) in single node, Kafka/Cassandra can be configured for Consistency+Partition (CP) or Availability+Partition (AP).',
  'backend'
),
(
  'Explain React Server Components (RSC) vs Client Components.',
  'RSC execute only on the server, allowing direct database access, avoiding client bundle size impacts, and security key exposures. Client Components execute on the client (and pre-render on the server), supporting hooks (useState, useEffect) and event listeners.',
  'frontend'
),
(
  'What is the Virtual DOM and how does React reconciliation work?',
  'React maintains a lightweight representation of the UI in memory (Virtual DOM). When state changes, a new Virtual DOM tree is generated. React compares the new tree with the old tree (Diffing Algorithm) and computes the minimal set of DOM operations to update the browser (Reconciliation/Fiber).',
  'frontend'
),
(
  'Explain debounce vs throttle and write custom implementation scenarios.',
  'Debouncing delays execution until a certain duration of inactivity has passed (e.g. search suggestions input). Throttling limits execution to once per time window (e.g. scroll handlers, window resizing).',
  'frontend'
),
(
  'How do you optimize Core Web Vitals (LCP, CLS, INP)?',
  'LCP (Largest Contentful Paint): Optimize image sizes, use lazy loading, self-host fonts, preconnect to CDNs. CLS (Cumulative Layout Shift): Reserve explicit dimensions for images/ads, avoid inserting dynamic content above existing content. INP (Interaction to Next Paint): Yield main thread using requestIdleCallback, break long tasks, optimize state management updates.',
  'frontend'
),
(
  'How does session-based authentication differ from token-based (JWT) authentication?',
  'Session-based: Server stores session state in memory/database and sends a Session ID cookie. Token-based: Server issues signed JWT containing payload. Client stores it (localStorage/HttpOnly cookie) and sends it in Authorization header. JWT is stateless, scaling better, but harder to revoke.',
  'fullstack'
),
(
  'Explain Database indexing and how B-Trees accelerate queries.',
  'An index is a data structure (typically a B-Tree) that avoids full-table scans. It maintains sorted search keys allowing binary-search-like traversals (O(log N)). Indexes speed up reads but slow down writes (INSERT/UPDATE must update the index tree).',
  'fullstack'
)
ON CONFLICT DO NOTHING;

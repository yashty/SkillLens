-- Curated, hand-written editorial content (not derived from job postings).

INSERT INTO projects (title, description, requirements, architecture, role_type)
SELECT v.title, v.description, v.requirements, v.architecture, v.role_type
FROM (VALUES
(
  'High-Scale E-Commerce Backend', 
  'A microservice-based e-commerce storefront handling heavy load and catalog management.',
  ARRAY['JWT Auth', 'Redis Caching', 'Kafka Events', 'Docker Containers', 'AWS ECS Deploy', 'PostgreSQL', 'RBAC Security', 'Prometheus Metrics'],
  'Client Gateway -> Node/Express App -> Redis Cache -> PostgreSQL (Write database) | Event Stream -> Kafka Broker -> Analytics Processor',
  'backend'
),
(
  'Real-time Chat & Collaboration Engine',
  'A WebSockets-powered communications server supporting horizontally scaled clusters.',
  ARRAY['WebSockets', 'Redis Pub/Sub', 'Node.js Cluster', 'MongoDB', 'GitHub Actions CI/CD', 'Docker', 'Testing (Jest)'],
  'Web Client -> WebSocket Gateway -> Node Server Cluster (Synced via Redis Pub/Sub Cache) -> MongoDB Storage',
  'backend'
),
(
  'SaaS Client Performance Analytics Dashboard',
  'A data-heavy analytical platform featuring responsive grid layouts and animated visualization charts.',
  ARRAY['React Server Components', 'Zustand state', 'SVG Charts', 'TypeScript strict', 'Tailwind CSS', 'Vite build', 'Jest / React Testing Library'],
  'Next.js App Router -> Server Components (Data fetch) -> Client Wrapper -> Zustand (Global View state) -> Canvas/SVG renderers',
  'frontend'
),
(
  'Drag-and-Drop Visual Content Constructor',
  'A canvas style builder tool for customizing layouts, compiling output, and state undo-redo.',
  ARRAY['TypeScript', 'dnd-kit', 'Tailwind', 'HTML5 Canvas', 'Local Storage persistence', 'E2E Testing (Playwright)'],
  'React Shell -> Context State -> Component Canvas Builder (dnd-kit) -> CSS Compiler -> LocalStorage History Reducer',
  'frontend'
),
(
  'Fullstack Collaborative Workspace SaaS',
  'A Slack/Notion style team workspace featuring documents collaboration and chat streams.',
  ARRAY['React Client', 'Node WebSocket server', 'Redis Sync', 'PostgreSQL', 'Docker Compose', 'CI/CD pipeline', 'Unit Tests'],
  'Web Client -> WebSocket server (Socket.io) -> Redis adapter (Horizontal sync) -> Postgres DB & S3 File Storage',
  'fullstack'
)
) AS v(title, description, requirements, architecture, role_type)
WHERE NOT EXISTS (SELECT 1 FROM projects p WHERE p.title = v.title);

INSERT INTO interview_questions (question, answer, role_type)
SELECT v.question, v.answer, v.role_type
FROM (VALUES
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
) AS v(question, answer, role_type)
WHERE NOT EXISTS (SELECT 1 FROM interview_questions q WHERE q.question = v.question AND q.role_type = v.role_type);

# SkillLens

Shows which skills developer job postings ask for, and where a resume has gaps.

## What the data is

- Postings come from public Greenhouse job boards (`GREENHOUSE_BOARDS`). Titles naming backend,
  frontend or full-stack engineering are taken at their word. For a plain "Software Engineer" title the
  role is inferred from the skills in the description (and marked as inferred); unclear ones are skipped.
- Demand, the skill graph and company stacks are computed from those postings. Postings not seen for
  `JOB_MAX_AGE_DAYS` (30) drop out.
- Project ideas and interview questions are hand-written (`server/migrations/003_curated_content.sql`).
- There is no salary or trend data.

## Run with Docker

```bash
cp .env.example .env   # set POSTGRES_PASSWORD
docker compose up --build -d
```

Open http://localhost:8080. The worker scrapes on start and then on `SCRAPE_CRON`.

## Run for development

Needs Node 22+, Postgres and Redis.

```bash
cd server && npm install && cp .env.example .env
npm run migrate
npm start          # API on :5000
npm run worker     # in a second terminal
```

```bash
npm install && npm run dev   # from the repository root
```

## Test

```bash
npm run lint && npm test && npm run build
cd server && npm test   # needs Postgres and Redis (PG* and REDIS_URL); uses its own schemas and Redis DB 15
```

## Configuration

Server settings are documented in `server/.env.example` and validated at startup.
`VITE_API_BASE_URL` (build time) is only needed if the API is on another origin; also set `CORS_ORIGIN`.

## Operations

- `GET /healthz` (process up), `GET /readyz` (Postgres and Redis reachable).
- Logs are JSON on stdout; each response carries an `x-request-id`.
- Trigger a scrape: `npm run scrape` in `server/`, or
  `POST /api/admin/scrape` with `Authorization: Bearer $ADMIN_TOKEN`.
- Migrations: add a new numbered file in `server/migrations/`; never edit an applied one.

## Before going public

- Terminate TLS in front of the `web` container, then raise `TRUST_PROXY` to 2.
- Back up the Postgres volume.
- Rate limits are held in memory, so they are per API instance.
- Add error tracking and uptime monitoring.
- PDF and text files are read in the browser. Resume text is sent to the API (not stored) and kept in the browser's local storage. Advisor questions
  and missing-skill names go to Google when `GEMINI_API_KEY` is set. The privacy page (`#privacy`) says so: set
  `OPERATOR_NAME` and `PRIVACY_CONTACT`, have the wording reviewed for your jurisdiction, and keep it in
  step with the code and your log retention.

### Upgrading from the earlier prototype

`npm run migrate` keeps existing data and deletes only the mock job listings the old scraper stored.
The old Compose file used Postgres 15 on a volume named `pgdata`; the new one starts fresh on
`pgdata16` and leaves the old volume untouched.

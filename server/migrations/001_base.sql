-- Safe on an empty database and on one created by the old schema.sql.
CREATE TABLE IF NOT EXISTS jobs (
    id SERIAL PRIMARY KEY,
    company VARCHAR(150) NOT NULL,
    title VARCHAR(200) NOT NULL,
    location VARCHAR(100) NOT NULL,
    experience_required INT,
    url TEXT UNIQUE NOT NULL,
    role_type VARCHAR(50) NOT NULL DEFAULT 'backend',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS job_skills (
    job_id INT REFERENCES jobs(id) ON DELETE CASCADE,
    skill_name VARCHAR(50) NOT NULL,
    category VARCHAR(50),
    PRIMARY KEY (job_id, skill_name)
);

CREATE TABLE IF NOT EXISTS projects (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT[] NOT NULL,
    architecture TEXT NOT NULL,
    role_type VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS interview_questions (
    id SERIAL PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    role_type VARCHAR(50) NOT NULL
);

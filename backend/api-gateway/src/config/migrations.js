/**
 * Database Migration Runner
 * Automatically applies pending migrations on startup
 */

const { query } = require('./database');

const CORE_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(255),
  phone VARCHAR(20),
  bio TEXT,
  career_field VARCHAR(255),
  headline VARCHAR(255),
  location VARCHAR(255),
  social_links JSONB,
  personality_traits JSONB,
  interests TEXT[],
  onboarding_completed BOOLEAN DEFAULT FALSE,
  onboarding_completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS career_field VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS headline VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS location VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS social_links JSONB;
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS onboarding_completed_at TIMESTAMP;

CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  category VARCHAR(100),
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_skills (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  skill_id INTEGER NOT NULL REFERENCES skills(id),
  skill_name VARCHAR(100),
  proficiency_level VARCHAR(50),
  years_of_experience INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, skill_id)
);

CREATE TABLE IF NOT EXISTS career_db (
  id SERIAL PRIMARY KEY,
  career_name VARCHAR(255) UNIQUE NOT NULL,
  description TEXT,
  required_skills TEXT[],
  average_salary INTEGER,
  job_market_demand VARCHAR(50),
  growth_rate VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_career_matches (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  career_name VARCHAR(255) NOT NULL,
  match_score FLOAT,
  explanation TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, career_name)
);

CREATE INDEX IF NOT EXISTS idx_user_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_user_skills_user_id ON user_skills(user_id);
CREATE INDEX IF NOT EXISTS idx_career_matches_user_id ON user_career_matches(user_id);
CREATE INDEX IF NOT EXISTS idx_skills_name ON skills(name);
`;

const ASSESSMENT_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS skill_assessments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  skill_category VARCHAR(100),
  difficulty_level VARCHAR(50),
  total_questions INT NOT NULL,
  passing_score INT DEFAULT 70,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_questions (
  id SERIAL PRIMARY KEY,
  assessment_id INT NOT NULL REFERENCES skill_assessments(id) ON DELETE CASCADE,
  question_number INT NOT NULL,
  question_text TEXT NOT NULL,
  question_type VARCHAR(50),
  option_a VARCHAR(255),
  option_b VARCHAR(255),
  option_c VARCHAR(255),
  option_d VARCHAR(255),
  correct_answer VARCHAR(50),
  explanation TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_assessment_results (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assessment_id INT NOT NULL REFERENCES skill_assessments(id) ON DELETE CASCADE,
  score INT NOT NULL,
  total_questions INT NOT NULL,
  percentage DECIMAL(5,2),
  passed BOOLEAN DEFAULT FALSE,
  time_taken_minutes INT,
  answers_json JSONB,
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_assessment_results ON user_assessment_results(user_id);
CREATE INDEX IF NOT EXISTS idx_assessment_results ON user_assessment_results(assessment_id);
`;

async function runMigrations() {
  try {
    await query(CORE_SCHEMA_SQL);
    await query(ASSESSMENT_SCHEMA_SQL);
    console.log('✓ Core account schema ensured');
  } catch (err) {
    console.warn('Error ensuring schema:', err.message);
  }
}

module.exports = { runMigrations };

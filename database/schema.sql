"""
Database schema initialization
"""

# Run this file to create all tables in PostgreSQL
# psql -U postgres -d ai_career_compass -f schema.sql

-- Drop existing tables (if needed)
DROP TABLE IF EXISTS user_career_matches CASCADE;
DROP TABLE IF EXISTS user_skills CASCADE;
DROP TABLE IF EXISTS skills CASCADE;
DROP TABLE IF EXISTS career_db CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,  -- Use bcrypt in production
    full_name VARCHAR(255),
    phone VARCHAR(20),
    bio TEXT,
    personality_traits JSONB,
    interests TEXT[],
    onboarding_completed BOOLEAN DEFAULT FALSE,
    onboarding_completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Skills lookup table
CREATE TABLE skills (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    category VARCHAR(100),
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User skills mapping
CREATE TABLE user_skills (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_id INTEGER NOT NULL REFERENCES skills(id),
    skill_name VARCHAR(100),
    proficiency_level VARCHAR(50),  -- beginner, intermediate, advanced, expert
    years_of_experience INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, skill_id)
);

-- Career database
CREATE TABLE career_db (
    id SERIAL PRIMARY KEY,
    career_name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    required_skills TEXT[],
    average_salary INTEGER,
    job_market_demand VARCHAR(50),  -- high, medium, low
    growth_rate VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User career matches (cache for recommendations)
CREATE TABLE user_career_matches (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    career_name VARCHAR(255) NOT NULL,
    match_score FLOAT,
    explanation TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, career_name)
);

-- Create indexes for better performance
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_user_skills_user_id ON user_skills(user_id);
CREATE INDEX idx_career_matches_user_id ON user_career_matches(user_id);
CREATE INDEX idx_skills_name ON skills(name);

-- Add some default skills
INSERT INTO skills (name, category, description) VALUES
('Python', 'Programming', 'High-level programming language'),
('Java', 'Programming', 'Object-oriented programming language'),
('JavaScript', 'Programming', 'Web programming language'),
('SQL', 'Database', 'Structured Query Language'),
('Git', 'DevOps', 'Version control system'),
('Docker', 'DevOps', 'Containerization platform'),
('Kubernetes', 'DevOps', 'Container orchestration'),
('AWS', 'Cloud', 'Amazon Web Services'),
('Machine Learning', 'AI/ML', 'ML algorithms and techniques'),
('TensorFlow', 'AI/ML', 'ML framework'),
('React', 'Frontend', 'JavaScript library for UI'),
('CSS', 'Frontend', 'Styling language'),
('Statistics', 'Data', 'Statistical analysis'),
('R', 'Programming', 'Statistical programming language'),
('Leadership', 'Soft Skills', 'Leadership abilities'),
('Communication', 'Soft Skills', 'Communication skills'),
('Design', 'Design', 'UI/UX design'),
('Figma', 'Design', 'Design tool');

-- Add some default careers
INSERT INTO career_db (career_name, description, required_skills, average_salary, job_market_demand, growth_rate) VALUES
('Software Engineer', 'Develop and maintain software applications', ARRAY['Python', 'Java', 'JavaScript', 'Git', 'SQL'], 120000, 'high', 'high'),
('Data Scientist', 'Analyze data and build ML models', ARRAY['Python', 'SQL', 'Statistics', 'Machine Learning', 'R'], 130000, 'high', 'high'),
('DevOps Engineer', 'Manage infrastructure and deployment', ARRAY['Docker', 'Kubernetes', 'Linux', 'AWS'], 125000, 'high', 'high'),
('Product Manager', 'Lead product strategy and development', ARRAY['Leadership', 'Communication', 'Analytics'], 135000, 'medium', 'medium'),
('UX/UI Designer', 'Design user interfaces and experiences', ARRAY['Design', 'Figma', 'CSS', 'Communication'], 115000, 'high', 'high');

# AI Career Compass - Full Stack Documentation

## 🎯 Project Overview

AI Career Compass is a full-stack AI-powered career guidance platform that analyzes student data and recommends personalized career paths aligned with real-time job market trends.

## 🏗️ Architecture

### Tech Stack

- **Backend API Gateway**: Node.js + Express
- **ML Service**: Python + FastAPI
- **Frontend**: React.js + Vite
- **Database**: PostgreSQL
- **ML Models**: TensorFlow / PyTorch
- **Containerization**: Docker & Docker Compose

### System Architecture

```
┌─────────────────────────────────┐
│         React Frontend          │
│         (Port 5173)             │
└──────────────┬──────────────────┘
               │
               ▼
┌──────────────────────────────────┐
│    Node.js API Gateway          │
│    (Port 3000)                  │
└──────┬──────────────┬────────────┘
       │              │
    Auth         Career Routes
       │              │
       ▼              ▼
┌─────────────────────────────────┐
│    FastAPI ML Service           │
│    (Port 8000)                  │
└──────────────┬──────────────────┘
               │
               ▼
┌─────────────────────────────────┐
│    PostgreSQL Database          │
│    (Port 5432)                  │
└─────────────────────────────────┘
```

## 📁 Project Structure

```
ai-career-compass/
├── backend/
│   ├── api-gateway/              # Node.js Express API
│   │   ├── src/
│   │   │   ├── routes/           # API routes
│   │   │   ├── controllers/      # Request handlers
│   │   │   ├── middleware/       # Auth, error handling
│   │   │   ├── config/           # Database config
│   │   │   ├── utils/            # Helper functions
│   │   │   └── index.js          # Entry point
│   │   ├── package.json
│   │   ├── Dockerfile
│   │   └── .env.example
│   │
│   └── ml-service/               # Python FastAPI
│       ├── app/
│       │   ├── models/           # ML models
│       │   ├── routers/          # API endpoints
│       │   ├── schemas/          # Pydantic models
│       │   ├── services/         # Business logic
│       │   ├── utils/            # Preprocessing
│       │   └── main.py           # FastAPI app
│       ├── requirements.txt
│       ├── Dockerfile
│       └── .env.example
│
├── frontend/                      # React + Vite
│   ├── src/
│   │   ├── components/           # React components
│   │   ├── pages/                # Page components
│   │   ├── services/             # API services
│   │   ├── hooks/                # Custom hooks
│   │   ├── styles/               # CSS files
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   ├── vite.config.js
│   ├── Dockerfile
│   ├── index.html
│   └── .env.example
│
├── database/
│   ├── schema.sql                # Database schema
│   ├── migrations/
│   │   └── 001_init_schema.py    # Migration script
│   └── seeds/
│       └── seed_data.py          # Sample data
│
├── ml/
│   ├── data/
│   │   ├── raw/                  # Raw datasets
│   │   └── processed/            # Processed data
│   ├── models/                   # Trained models
│   ├── training/                 # Training scripts
│   └── preprocessing/            # Data processing
│
├── docs/                          # Documentation
├── docker-compose.yml             # Docker composition
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- Python 3.11+
- PostgreSQL 15+
- Docker & Docker Compose (optional)

### Setup Instructions

#### 1. Clone Repository

```bash
git clone <repository-url>
cd ai-career-compass
```

#### 2. Database Setup

```bash
# Create PostgreSQL database
createdb ai_career_compass

# Run migrations
cd database/migrations
python 001_init_schema.py

# Seed sample data
cd ../seeds
python seed_data.py
```

#### 3. Backend Setup

##### API Gateway (Node.js)

```bash
cd backend/api-gateway

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Start development server
npm run dev
# Server runs on http://localhost:3000
```

##### ML Service (FastAPI)

```bash
cd backend/ml-service

# Copy environment file
cp .env.example .env

# Install dependencies
pip install -r requirements.txt

# Start development server
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
# Server runs on http://localhost:8000
```

#### 4. Frontend Setup

```bash
cd frontend

# Copy environment file
cp .env.example .env

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend runs on http://localhost:5173
```

### Docker Setup (Alternative)

```bash
# Build and run all services
docker-compose up --build

# Services will be available at:
# Frontend: http://localhost:5173
# API Gateway: http://localhost:3000
# ML Service: http://localhost:8000
# Database: localhost:5432
```

## 📚 API Documentation

### Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer <token>
```

### User Routes

#### Register User

```
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "John Doe"
}
```

#### Login

```
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get User Profile

```
GET /api/user/profile
Authorization: Bearer <token>
```

#### Update Profile

```
PUT /api/user/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "fullName": "John Updates",
  "bio": "Aspiring developer",
  "interests": ["coding", "AI"],
  "personalityTraits": {"analytical": 0.8, "creative": 0.6}
}
```

#### Add Skill

```
POST /api/user/skills
Authorization: Bearer <token>
Content-Type: application/json

{
  "skillName": "Python",
  "proficiencyLevel": "advanced"
}
```

### Career Routes

#### Get Recommendations

```
POST /api/career/recommend
Authorization: Bearer <token>

Response:
{
  "user_id": 1,
  "careers": [
    {
      "career": "Software Engineer",
      "score": 0.85,
      "explanation": "...",
      "growth_potential": "high"
    }
  ],
  "timestamp": "2024-01-15T10:30:00"
}
```

#### Analyze Skill Gap

```
POST /api/career/skill-gap
Authorization: Bearer <token>
Content-Type: application/json

{
  "careerName": "Data Scientist"
}

Response:
{
  "career": "Data Scientist",
  "user_skills": ["Python", "SQL"],
  "missing_skills": [
    {
      "skill": "Machine Learning",
      "importance": "high",
      "estimated_time_to_learn": "6-12 months"
    }
  ],
  "skill_match_percentage": 40.0
}
```

#### Get Learning Roadmap

```
POST /api/career/roadmap
Authorization: Bearer <token>
Content-Type: application/json

{
  "careerName": "Software Engineer"
}

Response:
{
  "career": "Software Engineer",
  "short_term": [...],
  "mid_term": [...],
  "long_term": [...],
  "estimated_total_months": 12
}
```

## 🎨 Frontend Components

### Dashboard
- User profile overview
- Top career recommendations
- Quick action buttons

### Career Recommendations
- List of all career matches
- Detail panel with skill analysis
- Growth potential indicators

### Skill Gap Analysis
- Circular progress indicator
- Current skills display
- Missing skills with importance levels
- Estimated learning time

### Learning Roadmap
- Short-term, mid-term, long-term phases
- Structured timeline
- Resource recommendations
- Download/share options

## 🔒 Security Features

- JWT-based authentication
- Password hashing (implement bcrypt in production)
- CORS protection
- SQL injection prevention (parameterized queries)
- Input validation and sanitization
- Rate limiting (implement in production)

## 🚀 Performance Optimizations

- Connection pooling in database
- Caching for career data
- Lazy loading of components
- Optimized SQL queries with indexes
- Gzip compression for responses

## 📝 Database Schema

### Users Table
```sql
- id (PK)
- email (UNIQUE)
- password
- full_name
- phone
- bio
- personality_traits (JSONB)
- interests (TEXT[])
- created_at
- updated_at
```

### Skills Table
```sql
- id (PK)
- name (UNIQUE)
- category
- description
```

### User Skills
```sql
- id (PK)
- user_id (FK)
- skill_id (FK)
- skill_name
- proficiency_level
- years_of_experience
```

### Career Database
```sql
- id (PK)
- career_name (UNIQUE)
- description
- required_skills (TEXT[])
- average_salary
- job_market_demand
- growth_rate
```

### User Career Matches
```sql
- id (PK)
- user_id (FK)
- career_name
- match_score
- explanation
- created_at
```

## 🔧 ML Model Architecture

The recommendation engine uses:

1. **Skill Matching** (60% weight)
   - Compares user skills with career requirements
   - Binary encoding of skills
   - Weighted score based on proficiency levels

2. **Interest Alignment** (40% weight)
   - Maps user interests to career interests
   - Vectorized interest representation

3. **Personality Traits** (optional)
   - Optional trait matching for better accuracy

## 🧪 Testing

Backend testing (Node.js):
```bash
cd backend/api-gateway
npm test
```

FastAPI testing:
```bash
cd backend/ml-service
pytest tests/
```

Frontend testing:
```bash
cd frontend
npm test
```

## 📦 Deployment

### Production Build

```bash
# Frontend
cd frontend
npm run build
# Output in dist/ folder

# Docker deployment
docker-compose -f docker-compose.yml build
docker-compose -f docker-compose.yml up -d
```

### Environment Variables

Copy `.env.example` to `.env` and update:

**API Gateway** (.env):
```
PORT=3000
ML_SERVICE_URL=http://ml-service:8000
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=<your-password>
JWT_SECRET=<strong-secret-key>
NODE_ENV=production
```

**ML Service** (.env):
```
ML_SERVICE_PORT=8000
DATABASE_URL=postgresql://...
ML_MODEL_PATH=./ml/models/career_model.pkl
DEBUG=False
```

**Frontend** (.env):
```
VITE_API_URL=https://api.yourdomain.com
VITE_ENV=production
```

## 📞 Support

For issues and questions:
1. Check documentation
2. Review API endpoints
3. Check database schema
4. Enable debug logging

## 📜 License

MIT License - See LICENSE file for details

## 👥 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

---

**Last Updated**: March 20, 2024
**Version**: 1.0.0

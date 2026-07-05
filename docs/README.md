# AI Career Compass - Full Stack Documentation

## 🎯 Project Overview

AI Career Compass is a full-stack AI-powered career guidance platform designed to help students and professionals make informed career decisions. The application analyzes a user's skills, interests, education, and assessment results to generate personalized career recommendations, identify skill gaps, and create learning roadmaps

## ✨ Key Features

🔐 Authentication
- Secure User Registration
- User Login
- JWT Authentication
- Session Management

👤 Profile Management
- Update Profile
- Manage Skills
- Education Details
- Career Interests

🤖 AI Career Recommendation
- AI-based Career Suggestions
- Personalized Recommendations
- Interest Matching

📊 Skill Assessment
- Career Assessment Tests
- Performance Analysis
- Skill Evaluation
- Career Compatibility Score

📈 Skill Gap Analysis
- Missing Skills Detection
- Career Requirement Comparison
- Learning Recommendations
- Progress Tracking

🛣 Personalized Learning Roadmap
- Step-by-step Learning Path
- Recommended Technologies
- Skill Timeline
- Goal Tracking

📊 Analytics Dashboard
- Assessment Reports
- Recommendation History
- User Progress
- Career Insights

## Tech Stack

- **Backend API Gateway**: Node.js + Express
- **ML Service**: Python + FastAPI
- **Frontend**: React.js + Vite
- **Database**: PostgreSQL
- **ML Models**: TensorFlow / PyTorch
- **Containerization**: Docker & Docker Compose

## System Architecture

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
## 💻 Workflow

```text
User Login
     │
     ▼
Career Assessment
     │
     ▼
Skill Analysis
     │
     ▼
AI Recommendation
     │
     ▼
Skill Gap Analysis
     │
     ▼
Learning Roadmap
     │
     ▼
Analytics Dashboard
```

## 🚀 Getting Started

### Prerequisites
```
- Node.js 18+
- Python 3.11+
- PostgreSQL 15+
- Docker & Docker Compose (optional)

### Setup Instructions
```

#### Clone Repository
```bash
git clone https://github.com/Vero1410/AI-Career-Compass.git
cd ai-career-compass
```

####  Database Setup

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

#### Backend Setup
```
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

#### Frontend Setup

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
```
### Authentication

All protected endpoints require JWT token in Authorization header:

Authentication

- Register
- Login
- JWT Authentication

Career

- Career Recommendation
- Skill Gap Analysis
- Learning Roadmap

Profile

- User Profile
- Skill Management
```
## Database
```
The application stores:

- Users
- Skills
- Career Recommendations
- Learning Roadmaps
- User Profiles
```

## 🔧 ML Model Architecture
```
AI Recommendation Engine

The recommendation engine evaluates:

- User Skills
- Interests
- Personality Traits

The model compares user profiles with career requirements to generate personalized recommendations and learning roadmaps.
```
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

## 👩‍💻 Author
Veronika S

GitHub: https://github.com/Vero1410

# Setup Guide

## Quick Start

### 1. Database
```bash
cd database/migrations
python 001_init_schema.py
cd ../seeds
python seed_data.py
```

### 2. API Gateway
```bash
cd backend/api-gateway
cp .env.example .env
npm install
npm run dev
```

### 3. ML Service
```bash
cd backend/ml-service
cp .env.example .env
pip install -r requirements.txt
python -m uvicorn app.main:app --reload
```

### 4. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Docker Mode
```bash
docker-compose up --build
```

## Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login user |
| GET | /api/user/profile | Get user profile |
| PUT | /api/user/profile | Update profile |
| POST | /api/user/skills | Add skill |
| POST | /api/career/recommend | Get recommendations |
| POST | /api/career/skill-gap | Analyze skill gap |
| POST | /api/career/roadmap | Get learning roadmap |

## Features

✅ User authentication & profile management
✅ AI-powered career recommendations
✅ Skill gap analysis
✅ Learning roadmaps
✅ PostgreSQL database
✅ RESTful APIs
✅ Responsive UI
✅ Docker support

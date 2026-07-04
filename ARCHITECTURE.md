"""
AI Career Compass - System Architecture & Design Document
"""

# 🏗️ SYSTEM ARCHITECTURE

## High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                       User Browser                              │
│                  (http://localhost:5173)                        │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ HTTP(S)
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│                    React Frontend (Port 5173)                   │
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────┐        │
│  │  Dashboard   │  │ Recommendations├──┤  Skill Gap   │        │
│  └──────────────┘  └──────────────┘  └────────────────┘        │
│                          │                                      │
│  ┌──────────────┐         │          ┌──────────────┐          │
│  │   Roadmap    └─────────┤──────────┤  API Client  │          │
│  └──────────────┘         │          └──────────────┘          │
│                           │                                    │
│  Vite Build Tool          │  Axios HTTP Client               │
│  React Router             │  React Hooks                      │
│  Chart.js Visualizations  │  State Management                 │
└───────────────────────────┬─────────────────────────────────────┘
                            │
                            │ REST API (JSON)
                            │
┌───────────────────────────▼─────────────────────────────────────┐
│           API Gateway - Node.js + Express (Port 3000)           │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               Authentication Layer                       │  │
│  │  - JWT Token Validation                                 │  │
│  │  - User Session Management                              │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            │                                   │
│  ┌────────────┐  ┌────────┴────────┐  ┌──────────────────┐   │
│  │   Auth     │  │    User Routes  │  │  Career Routes   │   │
│  │  Routes    │  │   (Profile/     │  │ (Recommendations│   │
│  │ (Register/ │  │   Skills)       │  │  /Skill Gap/    │   │
│  │  Login)    │  │                 │  │  Roadmap)       │   │
│  └────────────┘  └────────────────┘  └──────────────────┘   │
│                                                                 │
│  Error Handling Middleware                                     │
│  Database Connection Pool (PostgreSQL)                         │
│  ML Service Communication (Axios)                              │
└───────────────────────────┬─────────────────────────────────────┘
           │                │                           │
           │ REST API       │                           │ SQL
           │ (JSON)         │                           │
           │                │                           │
    ┌──────▼────────┐   ┌───▼──────────┐    ┌──────────▼──────────┐
    │ ML Service    │   │  ML Service  │    │   PostgreSQL DB    │
    │ (Port 8000)   │   │  (Inference) │    │    (Port 5432)     │
    │               │   │              │    │                    │
    │ FastAPI       │◄──┤ Career Model │    │ ┌────────────────┐ │
    │               │   │ - Recommend· │    │ │ users          │ │
    │ Routers:      │   │ - Skill Gap  │    │ │ skills         │ │
    │ /recommend    │   │ - Roadmap    │    │ │ user_skills    │ │
    │ /skill-gap    │   │              │    │ │ career_db      │ │
    │ /roadmap      │   └──────────────┘    │ │ user_career    │ │
    │               │                        │ │ matches        │ │
    │ Pydantic      │   Data Processing:    │ └────────────────┘ │
    │ Validation    │   - Skill Processor    │                    │
    │ Async DB      │   - Interest Processor │ Indexes:           │
    │               │   - Personality Proc.  │ - Email (PK)      │
    └───────────────┘   - Normalization      │ - Skill Name      │
                         - Encoding          │ - User ID (FK)    │
                                             │ - Career Name     │
                                             └────────────────────┘

```

## Data Flow

### 1. User Registration/Login Flow

```
User Input (Email/Password)
        │
        ▼
React Component → API Client
        │
        ▼
POST /api/auth/register | login
        │
        ▼
Node.js Middleware (Validation)
        │
        ▼
Database Query (PostgreSQL)
        │
        ▼
JWT Token Generated
        │
        ▼
Response to Frontend (Token + User Data)
        │
        ▼
LocalStorage (Token Stored)
        │
        ▼
User Authenticated ✓
```

### 2. Get Career Recommendations Flow

```
User Profile (Skills, Interests)
        │
        ▼
React Component → API Client
        │
        ▼
POST /api/career/recommend (with JWT)
        │
        ▼
API Gateway: Auth Middleware (Validate Token)
        │
        ▼
Fetch User Profile from Database
        │
        ▼
Call ML Service: POST /recommend
        │
        ▼
FastAPI Service
  ├─ Load Career Database
  ├─ Load ML Model
  ├─ Normalize User Data
  ├─ Calculate Skill Match (60% weight)
  ├─ Calculate Interest Match (40% weight)
  └─ Generate Recommendations (Ranked)
        │
        ▼
Cache Results in Database
        │
        ▼
Return Recommendations to Frontend
        │
        ▼
React Components Display Results
        │
        ▼
User Views Career Matches ✓
```

### 3. Skill Gap Analysis Flow

```
User Input (Career Selection)
        │
        ▼
React Component → API Client
        │
        ▼
POST /api/career/skill-gap (Career Name, JWT)
        │
        ▼
API Gateway Routes to ML Service
        │
        ▼
FastAPI Service
  ├─ Get User Skills
  ├─ Get Career Required Skills
  ├─ Compare Skills
  ├─ Identify Missing Skills
  ├─ Estimate Learning Time
  └─ Rate Importance (High/Medium/Low)
        │
        ▼
Return Skill Gap Analysis
        │
        ▼
React: Visualize with Charts
        │
        ▼
User Views Skill Gaps ✓
```

## Component Hierarchy (Frontend)

```
App
├── Navigation Bar
│   ├── Logo
│   ├── Menu Links
│   └── User Settings
│
├── Routes
│   ├── Dashboard
│   │   ├── ProfileCard
│   │   ├── RecommendationsPreview
│   │   └── QuickActions
│   │
│   ├── CareerRecommendations
│   │   ├── CareersList
│   │   │   └── CareerCard (x5)
│   │   └── DetailsPanel
│   │       ├── CareerInfo
│   │       ├── SkillAnalysis
│   │       └── ActionButtons
│   │
│   ├── SkillGap
│   │   ├── CareerSelector
│   │   ├── ProgressIndicator
│   │   ├── CurrentSkillsGrid
│   │   ├── MissingSkillsTable
│   │   └── ActionButtons
│   │
│   └── Roadmap
│       ├── CareerSelector
│       ├── RoadmapPhases
│       │   ├── ShortTermPhase
│       │   │   └── TimelineSteps
│       │   ├── MidTermPhase
│       │   │   └── TimelineSteps
│       │   └── LongTermPhase
│       │       └── TimelineSteps
│       └── ActionButtons
│
└── Footer
    └── Copyright Info
```

## Database Relationships

```
users (1)
  │
  ├─── (M) user_skills ─── (M) skills
  │
  └─── (1) user_career_matches
        │
        └─── (M) career_db

Users can have:
- Multiple skills (with proficiency levels)
- Multiple career recommendations (with scores)
- One profile (with interests and traits)

Skills can:
- Belong to multiple users (many-to-many)
- Be required by multiple careers

Careers can:
- Match multiple users (many-to-one)
- Require multiple skills
```

## ML Algorithm Structure

```
Career Recommendation Algorithm:

INPUT: UserProfile {
  skills: [Python(advanced), JavaScript(beginner), Git(advanced)],
  interests: [technology, problem-solving, coding],
  personality_traits: {analytical: 0.8, creative: 0.6}
}

FOR EACH career IN career_database:
  
  Step 1: Calculate Skill Match
  ────────────────────────────
  user_skills_count = 3
  matching_skills = 2 (Python, Git match with Software Engineer)
  skill_match_score = 2/5 = 0.4
  Weight: 60%
  
  Step 2: Calculate Interest Match
  ───────────────────────────────
  user_interests = 3
  matching_interests = 3 (all match Software Engineer)
  interest_match_score = 3/3 = 1.0
  Weight: 40%
  
  Step 3: Combine Scores
  ─────────────────────
  final_score = (0.4 * 0.6) + (1.0 * 0.4)
              = 0.24 + 0.4
              = 0.64 (64% match)
  
  Step 4: Generate Explanation
  ────────────────────────────
  explanation ← "You have 40% skill alignment..."

OUTPUT: Ranked list of careers with scores
```

## Security Architecture

```
Frontend Security
├── Input Validation
├── XSS Prevention (DOMPurify)
├── CSRF Protection
└── Secure Storage (JWT in localStorage)

API Gateway Security
├── JWT Validation
├── Rate Limiting (to implement)
├── CORS Configuration
├── Input Sanitization
├── SQL Injection Prevention (Parameterized Queries)
├── Error Handling (No sensitive info in errors)
└── Logging (Audit trail)

Database Security
├── User Authentication
├── Connection Pooling
├── Parameterized Queries
├── Encryption (at rest - to implement)
└── Backup Strategy (to implement)

ML Service Security
├── Input Validation
├── Model Access Control
├── Rate Limiting (to implement)
└── Logging (Inference tracking)
```

## Deployment Architecture

```
Production Deployment:

┌─────────────────────────────────────────────────┐
│         Docker Container Orchestration          │
│              (Docker Compose or K8s)            │
└─────────────────────────────────────────────────┘
        │                    │                   │
        ▼                    ▼                   ▼
   ┌─────────┐          ┌─────────┐         ┌──────────┐
   │ Frontend│          │   API   │         │    ML    │
   │Container│          │Gateway  │         │ Service  │
   │(React)  │          │Container│         │Container │
   │Port 5173│          │Port 3000│         │Port 8000 │
   └─────────┘          └─────────┘         └──────────┘
        │                    │                   │
        └────────────────────┼───────────────────┘
                             │
                             ▼
                      ┌─────────────────┐
                      │  PostgreSQL DB  │
                      │  Container      │
                      │  Port 5432      │
                      │  (Persistent)   │
                      └─────────────────┘
```

## Error Handling Flow

```
Error Occurs (Any Layer)
      │
      ▼
Try-Catch Block
      │
      ├─ Frontend Error → User-friendly message
      │                  Logged to console
      │
      ├─ API Error → Error response with status code
      │              No sensitive data
      │              Logged to server
      │
      └─ Database Error → Caught in connection pool
                          Retry logic or fallback
```

## Performance Optimization Strategy

```
Database Layer
├─ Connection Pooling (10 connections)
├─ Query Optimization (Indexes on FK, unique fields)
├─ Caching (User profiles, career data)
└─ Pagination (For large result sets)

API Layer
├─ Request Compression (gzip)
├─ Response Caching (ETag support)
├─ Rate Limiting (to be implemented)
└─ Load Balancing (for scaling)

Frontend Layer
├─ Code Splitting (Vite)
├─ Lazy Loading (Components)
├─ Image Optimization (to add)
├─ Minification (Production build)
└─ Caching Policy (Service Workers - future)

ML Layer
├─ Model Caching (In memory)
├─ Batch Processing (When possible)
├─ Asynchronous Operations
└─ Efficient Algorithms (No N+1 queries)
```

## Scalability Considerations

```
Horizontal Scaling
├─ Multiple API Gateway instances
├─ Multiple ML Service instances
├─ Database read replicas
└─ Load balancer (nginx, HAProxy)

Vertical Scaling
├─ Increase instance memory/CPU
├─ Optimize algorithms
└─ Increase database resources

Caching Strategy
├─ Redis for session data
├─ Career recommendations cache
├─ Skill database cache
└─ ML model in-memory cache

Database Optimization
├─ Sharding by user_id
├─ Archival of old recommendations
├─ Query result pagination
└─ Index optimization
```

---

This architecture provides:
✅ Clean separation of concerns
✅ Scalable microservices design
✅ Secure authentication & authorization
✅ Efficient data processing
✅ Responsive user interface
✅ Production-ready structure

"""
FastAPI ML Service - Main Application
Handles career recommendations, skill gap analysis, and roadmap generation
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from app.models.career_model import CareerRecommendationModel

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events"""
    print("🚀 Loading ML models...")
    ml_model = CareerRecommendationModel()
    ml_model.load_model()
    app.state.ml_model = ml_model
    yield
    print("🛑 Shutting down...")

app = FastAPI(
    title="AI Career Compass - ML Service",
    description="ML inference service for career recommendations",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint
@app.get("/health")
async def health_check():
    """Health check endpoint"""
    model_loaded = hasattr(app.state, 'ml_model') and app.state.ml_model is not None
    return {
        "status": "ML Service healthy",
        "model_loaded": model_loaded
    }

# Import and include routers
from app.routers import recommendation_router, skillgap_router, roadmap_router

app.include_router(recommendation_router.router, prefix="/api", tags=["recommendations"])
app.include_router(skillgap_router.router, prefix="/api", tags=["skill-gap"])
app.include_router(roadmap_router.router, prefix="/api", tags=["roadmap"])

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("ML_SERVICE_PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)

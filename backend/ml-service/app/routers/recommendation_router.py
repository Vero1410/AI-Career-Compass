"""
Recommendation router endpoints
"""

from fastapi import APIRouter, HTTPException, Request
from app.schemas.models import PredictRequest, PredictResponse, CareerRecommendation
from datetime import datetime

router = APIRouter()


@router.post("/predict", response_model=PredictResponse)
async def get_recommendations(profile: PredictRequest, request: Request):
    """
    Get career recommendations based on user profile
    
    Example request:
    {
        "user_id": 1,
        "skills": [
            {"skill_name": "Python", "proficiency_level": "advanced"},
            {"skill_name": "SQL", "proficiency_level": "intermediate"}
        ],
        "interests": ["technology", "data"],
        "personality_traits": {"analytical": 0.8, "creative": 0.6}
    }
    """
    try:
        ml_model = request.app.state.ml_model
        if ml_model is None:
            raise HTTPException(status_code=503, detail="ML Model not loaded")
        
        # Extract skills
        skills = [skill.skill_name for skill in profile.user_skills]
        
        # Get recommendations
        recommendations = ml_model.get_recommendations(
            user_skills=skills,
            user_interests=profile.interests
        )
        
        # Map to response model
        career_recs = [
            CareerRecommendation(
                career=rec['career'],
                match_percentage=round(rec['score'] * 100, 2),
                explanation=rec['explanation'],
                growth_potential=rec.get('growth_potential')
            )
            for rec in recommendations[:3]
        ]
        
        response = PredictResponse(
            user_id=profile.user_id,
            careers=career_recs,
            timestamp=datetime.utcnow().isoformat()
        )
        
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

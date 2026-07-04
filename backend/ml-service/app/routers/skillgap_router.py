"""
Skill gap analysis router endpoints
"""

from fastapi import APIRouter, HTTPException, Request
from app.schemas.models import SkillGapRequest, SkillGapResponse

router = APIRouter()


@router.post("/skill-gap", response_model=SkillGapResponse)
async def analyze_skill_gap(request: Request, skill_request: SkillGapRequest):
    """
    Analyze skill gaps for a specific career
    
    Example request:
    {
        "user_skills": ["Python", "SQL"],
        "career": "Data Scientist"
    }
    """
    try:
        ml_model = request.app.state.ml_model
        if ml_model is None:
            raise HTTPException(status_code=503, detail="ML Model not loaded")
        
        gap_analysis = ml_model.get_skill_gap(
            user_skills=skill_request.user_skills,
            career=skill_request.selected_career
        )
        
        if 'error' in gap_analysis:
            raise HTTPException(status_code=404, detail=gap_analysis['error'])
        
        response = SkillGapResponse(
            selected_career=gap_analysis['selected_career'],
            user_skills=gap_analysis['user_skills'],
            missing_skills=gap_analysis['missing_skills'],
            skill_match_percentage=gap_analysis['skill_match_percentage']
        )
        
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

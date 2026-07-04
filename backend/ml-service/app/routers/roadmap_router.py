"""
Learning roadmap router endpoints
"""

from fastapi import APIRouter, HTTPException, Request
from app.schemas.models import RoadmapRequest, RoadmapResponse

router = APIRouter()


@router.post("/roadmap", response_model=RoadmapResponse)
async def get_roadmap(request: Request, payload: RoadmapRequest):
    """
    Get learning roadmap for a specific career
    
    Query param: career (e.g., "Data Scientist")
    """
    try:
        ml_model = request.app.state.ml_model
        if ml_model is None:
            raise HTTPException(status_code=503, detail="ML Model not loaded")
        
        roadmap_data = ml_model.get_roadmap(
            career=payload.selected_career,
            skill_gaps=payload.skill_gaps
        )
        
        if 'error' in roadmap_data:
            raise HTTPException(status_code=404, detail=roadmap_data['error'])
        
        response = RoadmapResponse(
            career=roadmap_data['career'],
            short_term=roadmap_data['short_term'],
            mid_term=roadmap_data['mid_term'],
            long_term=roadmap_data['long_term'],
            estimated_total_months=roadmap_data['estimated_total_months']
        )
        
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

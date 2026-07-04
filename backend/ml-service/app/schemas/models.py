"""
Pydantic schemas for request/response validation
"""

from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Dict


class SkillInput(BaseModel):
    """User skill input"""
    skill_name: str
    proficiency_level: str  # beginner, intermediate, advanced, expert


class PredictRequest(BaseModel):
    """Request payload for career prediction"""
    user_id: int
    user_skills: List[SkillInput]
    interests: Optional[List[str]] = []

    @field_validator('user_skills')
    @classmethod
    def validate_user_skills(cls, value: List[SkillInput]):
        if not value:
            raise ValueError('user_skills must contain at least one skill')
        return value


class CareerRecommendation(BaseModel):
    """Career recommendation output"""
    career: str
    match_percentage: float = Field(..., ge=0, le=100)
    explanation: str
    growth_potential: Optional[str] = None


class PredictResponse(BaseModel):
    """Career recommendations response"""
    user_id: int
    careers: List[CareerRecommendation]
    timestamp: str


class SkillGapRequest(BaseModel):
    """Skill gap analysis request"""
    user_skills: List[str]
    selected_career: str

    @field_validator('user_skills')
    @classmethod
    def validate_user_skills(cls, value: List[str]):
        normalized = [item.strip() for item in value if isinstance(item, str) and item.strip()]
        if not normalized:
            raise ValueError('user_skills must contain at least one non-empty skill')
        return normalized

    @field_validator('selected_career')
    @classmethod
    def validate_selected_career(cls, value: str):
        if not value or not value.strip():
            raise ValueError('selected_career is required')
        return value.strip()


class SkillGapItem(BaseModel):
    """Missing skill item"""
    skill: str
    importance: str  # high, medium, low
    estimated_time_to_learn: str


class SkillGapResponse(BaseModel):
    """Skill gap analysis response"""
    selected_career: str
    user_skills: List[str]
    missing_skills: List[SkillGapItem]
    skill_match_percentage: float


class RoadmapRequest(BaseModel):
    """Roadmap generation request"""
    selected_career: str
    skill_gaps: List[str]

    @field_validator('selected_career')
    @classmethod
    def validate_selected_career(cls, value: str):
        if not value or not value.strip():
            raise ValueError('selected_career is required')
        return value.strip()

    @field_validator('skill_gaps')
    @classmethod
    def validate_skill_gaps(cls, value: List[str]):
        normalized = [item.strip() for item in value if isinstance(item, str) and item.strip()]
        if not normalized:
            raise ValueError('skill_gaps must contain at least one missing skill')
        return normalized


class RoadmapStep(BaseModel):
    """Learning roadmap step"""
    title: str
    description: str
    duration_months: int
    resources: List[str]
    difficulty: str  # beginner, intermediate, advanced


class RoadmapResponse(BaseModel):
    """Learning roadmap response"""
    career: str
    short_term: List[RoadmapStep]  # 0-6 months
    mid_term: List[RoadmapStep]    # 6-12 months
    long_term: List[RoadmapStep]   # 12+ months
    estimated_total_months: int

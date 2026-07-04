"""
Recommendation service
"""

from typing import List, Dict
from app.models.career_model import CareerRecommendationModel


class RecommendationService:
    """Service for career recommendations"""
    
    def __init__(self, model: CareerRecommendationModel):
        self.model = model
    
    def get_recommendations(
        self,
        user_skills: List[str],
        user_interests: List[str],
        user_traits: Dict = None,
        top_n: int = None
    ) -> List[Dict]:
        """
        Get career recommendations
        
        Args:
            user_skills: List of user skills
            user_interests: List of user interests
            user_traits: User personality traits
            top_n: Number of recommendations to return
        
        Returns:
            List of recommendations with scores
        """
        recommendations = self.model.get_recommendations(user_skills, user_interests)
        
        if top_n:
            recommendations = recommendations[:top_n]
        
        return recommendations
    
    def get_skill_gap_analysis(self, user_skills: List[str], career: str) -> Dict:
        """
        Analyze skill gaps for a career
        
        Args:
            user_skills: List of user skills
            career: Target career
        
        Returns:
            Skill gap analysis
        """
        return self.model.get_skill_gap(user_skills, career)
    
    def get_learning_roadmap(self, career: str) -> Dict:
        """
        Get learning roadmap for career
        
        Args:
            career: Target career
        
        Returns:
            Learning roadmap
        """
        return self.model.get_roadmap(career)

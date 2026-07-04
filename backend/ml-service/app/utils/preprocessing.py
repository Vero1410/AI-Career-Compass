"""
Data preprocessing utilities for ML pipeline
"""

import numpy as np
from typing import List
import json


class SkillProcessor:
    """Process and normalize skill data"""
    
    @staticmethod
    def encode_skills(skills: List[str], all_skills: List[str]) -> np.ndarray:
        """
        Encode skills as binary vector
        """
        encoded = np.zeros(len(all_skills))
        for i, skill in enumerate(all_skills):
            if skill.lower() in [s.lower() for s in skills]:
                encoded[i] = 1
        return encoded
    
    @staticmethod
    def normalize_proficiency_level(level: str) -> float:
        """
        Convert proficiency level to numeric value (0-1)
        """
        levels = {
            'beginner': 0.25,
            'intermediate': 0.5,
            'advanced': 0.75,
            'expert': 1.0
        }
        return levels.get(level.lower(), 0.0)


class InterestProcessor:
    """Process and normalize interest data"""
    
    @staticmethod
    def vectorize_interests(interests: List[str], interest_categories: List[str]) -> np.ndarray:
        """
        Convert interests to vector
        """
        vector = np.zeros(len(interest_categories))
        for i, category in enumerate(interest_categories):
            if any(cat.lower() == interest.lower() for interest in interests for cat in [category]):
                vector[i] = 1.0
        return vector


class PersonalityProcessor:
    """Process personality traits"""
    
    @staticmethod
    def normalize_traits(traits: dict) -> dict:
        """
        Normalize personality trait values to 0-1 range
        """
        normalized = {}
        for key, value in traits.items():
            if isinstance(value, (int, float)):
                normalized[key] = max(0.0, min(1.0, value))
        return normalized

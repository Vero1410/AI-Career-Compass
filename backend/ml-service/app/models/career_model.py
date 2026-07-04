"""
Career Recommendation ML Model
Loads pre-trained model and performs inference
"""

import os
import pickle
import numpy as np
from typing import List, Dict
import json
from datetime import datetime

class CareerRecommendationModel:
    """
    Career recommendation model
    Combines rule-based logic with ML inference
    """
    
    def __init__(self):
        self.model = None
        self.skill_encoder = None
        self.career_data = self._load_career_database()
        self.skill_proficiency_map = {
            'beginner': 1,
            'intermediate': 2,
            'advanced': 3,
            'expert': 4
        }
    
    def _load_career_database(self):
        """Load career data from database"""
        careers = {
            'Software Engineer': {
                'required_skills': ['Python', 'Java', 'JavaScript', 'Git', 'SQL'],
                'interests': ['technology', 'problem-solving', 'coding'],
                'avg_salary': 120000,
                'growth_rate': 'high'
            },
            'Data Scientist': {
                'required_skills': ['Python', 'SQL', 'Statistics', 'Machine Learning', 'R'],
                'interests': ['data', 'analytics', 'research'],
                'avg_salary': 130000,
                'growth_rate': 'high'
            },
            'DevOps Engineer': {
                'required_skills': ['Docker', 'Kubernetes', 'Linux', 'CI/CD', 'AWS'],
                'interests': ['infrastructure', 'automation', 'cloud'],
                'avg_salary': 125000,
                'growth_rate': 'high'
            },
            'Product Manager': {
                'required_skills': ['Leadership', 'Communication', 'Analytics', 'Strategy'],
                'interests': ['business', 'product', 'strategy'],
                'avg_salary': 135000,
                'growth_rate': 'medium'
            },
            'UX/UI Designer': {
                'required_skills': ['Design', 'Figma', 'CSS', 'User Research', 'Prototyping'],
                'interests': ['design', 'creativity', 'user-experience'],
                'avg_salary': 115000,
                'growth_rate': 'high'
            },
            'Frontend Developer': {
                'required_skills': ['JavaScript', 'React', 'CSS', 'HTML', 'TypeScript'],
                'interests': ['web development', 'ui design', 'javascript'],
                'avg_salary': 110000,
                'growth_rate': 'high'
            },
            'Backend Developer': {
                'required_skills': ['Python', 'Node.js', 'SQL', 'APIs', 'Microservices'],
                'interests': ['server-side', 'databases', 'scalability'],
                'avg_salary': 115000,
                'growth_rate': 'high'
            },
            'Full Stack Developer': {
                'required_skills': ['JavaScript', 'React', 'Node.js', 'Python', 'SQL'],
                'interests': ['web development', 'full-stack', 'technology'],
                'avg_salary': 125000,
                'growth_rate': 'high'
            },
            'Machine Learning Engineer': {
                'required_skills': ['Python', 'TensorFlow', 'PyTorch', 'Deep Learning', 'Mathematics'],
                'interests': ['ai', 'machine learning', 'neural networks'],
                'avg_salary': 140000,
                'growth_rate': 'very high'
            },
            'Cybersecurity Analyst': {
                'required_skills': ['Network Security', 'Ethical Hacking', 'Python', 'Linux', 'Cryptography'],
                'interests': ['security', 'hacking', 'networks'],
                'avg_salary': 120000,
                'growth_rate': 'high'
            },
            'Cloud Architect': {
                'required_skills': ['AWS', 'Azure', 'GCP', 'Terraform', 'Kubernetes'],
                'interests': ['cloud computing', 'infrastructure', 'scalability'],
                'avg_salary': 150000,
                'growth_rate': 'very high'
            },
            'Mobile App Developer': {
                'required_skills': ['React Native', 'Flutter', 'Swift', 'Kotlin', 'Firebase'],
                'interests': ['mobile development', 'ios', 'android'],
                'avg_salary': 110000,
                'growth_rate': 'medium'
            },
            'Database Administrator': {
                'required_skills': ['SQL', 'PostgreSQL', 'MongoDB', 'Oracle', 'Data Modeling'],
                'interests': ['databases', 'data management', 'performance'],
                'avg_salary': 105000,
                'growth_rate': 'medium'
            },
            'Technical Writer': {
                'required_skills': ['Writing', 'Documentation', 'Markdown', 'API Documentation', 'Communication'],
                'interests': ['writing', 'documentation', 'knowledge sharing'],
                'avg_salary': 85000,
                'growth_rate': 'medium'
            },
            'QA Engineer': {
                'required_skills': ['Testing', 'Selenium', 'Python', 'Automation', 'Bug Tracking'],
                'interests': ['quality assurance', 'testing', 'automation'],
                'avg_salary': 95000,
                'growth_rate': 'medium'
            }
        }
        return careers
    
    def load_model(self):
        """Load pre-trained model from file"""
        # In production, load actual ML model
        model_path = os.getenv('ML_MODEL_PATH', './ml/models/career_model.pkl')
        try:
            if os.path.exists(model_path):
                with open(model_path, 'rb') as f:
                    self.model = pickle.load(f)
            else:
                print(f"Model not found at {model_path}, using fallback logic")
                self.model = None
        except Exception as e:
            print(f"Error loading model: {e}, using fallback logic")
            self.model = None
    
    def _calculate_skill_match(self, user_skills: List[str], required_skills: List[str]) -> float:
        """Calculate skill match percentage"""
        if not required_skills:
            return 0.0
        
        user_skills_lower = [s.lower() for s in user_skills]
        required_skills_lower = [s.lower() for s in required_skills]
        
        matches = sum(1 for skill in required_skills_lower if skill in user_skills_lower)
        return matches / len(required_skills)
    
    def _calculate_interest_match(self, user_interests: List[str], career_interests: List[str]) -> float:
        """Calculate interest match percentage"""
        if not career_interests or not user_interests:
            return 0.5
        
        user_interests_lower = [i.lower() for i in user_interests]
        career_interests_lower = [i.lower() for i in career_interests]
        
        matches = sum(1 for interest in career_interests_lower if interest in user_interests_lower)
        return matches / len(career_interests)
    
    def get_recommendations(self, user_skills: List[str], user_interests: List[str]) -> List[Dict]:
        """
        Generate career recommendations
        Returns ranked list of careers with scores
        """
        recommendations = []
        
        for career, data in self.career_data.items():
            skill_match = self._calculate_skill_match(user_skills, data['required_skills'])
            interest_match = self._calculate_interest_match(user_interests, data['interests'])
            
            # Weighted score: 60% skills, 40% interests
            final_score = (skill_match * 0.6) + (interest_match * 0.4)
            
            # Generate personalized explanation
            matched_skills = [s for s in user_skills if s.lower() in [rs.lower() for rs in data['required_skills']]]
            missing_skills = [s for s in data['required_skills'] if s.lower() not in [us.lower() for us in user_skills]]
            
            explanation_parts = []
            
            if matched_skills:
                if len(matched_skills) == 1:
                    explanation_parts.append(f"You have {matched_skills[0]} skills that align with {career} requirements.")
                elif len(matched_skills) <= 3:
                    explanation_parts.append(f"Your {', '.join(matched_skills)} skills are relevant for {career}.")
                else:
                    explanation_parts.append(f"Your skills in {', '.join(matched_skills[:2])} and others match {career} requirements well.")
            
            if user_interests:
                matched_interests = [i for i in user_interests if i.lower() in [ci.lower() for ci in data['interests']]]
                if matched_interests:
                    if len(matched_interests) == 1:
                        explanation_parts.append(f"Your interest in {matched_interests[0]} aligns perfectly with this career.")
                    else:
                        explanation_parts.append(f"Your interests in {', '.join(matched_interests)} complement this career path.")
            
            if not explanation_parts:
                explanation_parts.append(f"This career offers {data['growth_rate']} growth potential and matches your profile.")
            
            if missing_skills and len(missing_skills) <= 2:
                explanation_parts.append(f"Consider learning {', '.join(missing_skills)} to strengthen your fit.")
            
            explanation = " ".join(explanation_parts)
            
            recommendations.append({
                'career': career,
                'score': round(final_score, 3),
                'explanation': explanation,
                'growth_potential': data['growth_rate']
            })
        
        # Sort by score descending
        recommendations.sort(key=lambda x: x['score'], reverse=True)
        
        # Return top 5 recommendations
        return recommendations[:5]
    
    def get_skill_gap(self, user_skills: List[str], career: str) -> Dict:
        """Analyze skill gaps for a specific career"""
        if career not in self.career_data:
            return {'error': f'Career {career} not found'}
        
        required_skills = self.career_data[career]['required_skills']
        user_skills_lower = [s.lower() for s in user_skills]
        
        missing_skills = []
        for skill in required_skills:
            if skill.lower() not in user_skills_lower:
                importance = 'high' if skill in required_skills[:2] else 'medium'
                missing_skills.append({
                    'skill': skill,
                    'importance': importance,
                    'estimated_time_to_learn': '3-6 months' if importance == 'high' else '1-3 months'
                })
        
        skill_match = self._calculate_skill_match(user_skills, required_skills)
        
        return {
            'career': career,
            'user_skills': user_skills,
            'missing_skills': missing_skills,
            'skill_match_percentage': round(skill_match * 100, 1)
        }
    
    def get_roadmap(self, career: str) -> Dict:
        """Generate learning roadmap for career"""
        if career not in self.career_data:
            return {'error': f'Career {career} not found'}
        
        required_skills = self.career_data[career]['required_skills']
        
        roadmap = {
            'career': career,
            'short_term': [
                {
                    'title': f'Learn {required_skills[0]}',
                    'description': f'Master the fundamentals of {required_skills[0]}',
                    'duration_months': 3,
                    'resources': [f'{required_skills[0]} Online Course', 'YouTube Tutorials'],
                    'difficulty': 'beginner'
                }
            ],
            'mid_term': [
                {
                    'title': f'Master {required_skills[1]}',
                    'description': f'Develop intermediate skills in {required_skills[1]}',
                    'duration_months': 3,
                    'resources': [f'{required_skills[1]} Advanced Course', 'Real-world Projects'],
                    'difficulty': 'intermediate'
                }
            ],
            'long_term': [
                {
                    'title': 'Build Portfolio',
                    'description': 'Create real-world projects to showcase your skills',
                    'duration_months': 6,
                    'resources': ['GitHub', 'Open Source Contributions', 'Personal Projects'],
                    'difficulty': 'advanced'
                }
            ],
            'estimated_total_months': 12
        }
        
        return roadmap

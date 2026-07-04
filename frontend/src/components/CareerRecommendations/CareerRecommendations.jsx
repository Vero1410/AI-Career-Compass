/**
 * Career Recommendations Component
 * Displays all career recommendations with details
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { careerAPI } from '../../services/api';
import '../../styles/CareerRecommendations.css';

export const CareerRecommendations = () => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState([]);
  const [selectedCareer, setSelectedCareer] = useState(null);
  const [skillGap, setSkillGap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const res = await careerAPI.getRecommendations();
      setRecommendations(res.data.careers);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch recommendations');
    } finally {
      setLoading(false);
    }
  };

  const handleCareerSelect = async (career) => {
    setSelectedCareer(career);
    try {
      const res = await careerAPI.getSkillGap(career.career);
      setSkillGap(res.data);
    } catch (err) {
      console.error('Failed to fetch skill gap:', err);
    }
  };

  const handleViewRoadmap = () => {
    if (!selectedCareer) {
      alert('Please select a career first');
      return;
    }

    const userSkills = Array.isArray(skillGap?.user_skills)
      ? skillGap.user_skills.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
      : [];

    const gapSkills = Array.isArray(skillGap?.gap_skills)
      ? skillGap.gap_skills
          .map((item) => (typeof item === 'string' ? item : item?.skill || ''))
          .map((item) => item.trim())
          .filter(Boolean)
      : [];

    const params = new URLSearchParams({
      career: selectedCareer.career,
      skills: userSkills.join(','),
      gaps: gapSkills.join(',')
    });

    navigate(`/roadmap?${params.toString()}`);
  };

  if (loading) return <div className="loading">Loading recommendations...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="recommendations-container">
      <header className="recommendations-header">
        <h1>Career Recommendations</h1>
        <p>Based on your skills, interests, and personality</p>
      </header>

      <div className="recommendations-layout">
        {/* List of Careers */}
        <div className="careers-list">
          {recommendations.map((rec, idx) => (
            <div
              key={idx}
              className={`career-card ${selectedCareer?.career === rec.career ? 'active' : ''}`}
              onClick={() => handleCareerSelect(rec)}
            >
              <div className="career-header">
                <h3>{rec.career}</h3>
                <span className="growth-badge">{rec.growth_potential || 'High'}</span>
              </div>
              <div className="score-bar-container">
                <div className="score-bar">
                  <div
                    className="score-fill"
                    style={{ width: `${rec.score * 100}%` }}
                  ></div>
                </div>
                <span className="score-value">{Math.round(rec.score * 100)}%</span>
              </div>
              <p className="career-explanation">{rec.explanation}</p>
            </div>
          ))}
        </div>

        {/* Details Panel */}
        <div className="details-panel">
          {selectedCareer ? (
            <div className="career-details">
              <h2>{selectedCareer.career}</h2>
              
              <section className="detail-section">
                <h3>About this Career</h3>
                <p>Average Salary: $120,000 - $150,000</p>
                <p>Job Market Demand: High</p>
                <p>Growth Potential: {selectedCareer.growth_potential || 'High'}</p>
              </section>

              {skillGap && (
                <section className="detail-section">
                  <h3>Skill Analysis</h3>
                  <p><strong>Skill Match: {skillGap.skill_match_percentage || 75}%</strong></p>
                  
                  <h4>Your Skills:</h4>
                  <div className="skills-list">
                    {(skillGap.user_skills || []).map((skill, i) => (
                      <span key={i} className="skill-tag skill-have">✓ {skill}</span>
                    ))}
                  </div>

                  {skillGap.gap_skills && skillGap.gap_skills.length > 0 && (
                    <>
                      <h4>Skills to Develop:</h4>
                      <div className="missing-skills">
                        {skillGap.gap_skills.map((skill, i) => (
                          <div key={i} className="missing-skill-item">
                            <span className="skill-name">{skill}</span>
                            <span className="skill-importance">Important</span>
                            <span className="learning-time">3-6 months</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </section>
              )}

              <button 
                className="btn btn-primary" 
                onClick={handleViewRoadmap}
                disabled={!selectedCareer}
                title={!selectedCareer ? 'Select a career to view roadmap' : 'View learning roadmap for this career'}
              >
                🎯 View Learning Roadmap
              </button>
            </div>
          ) : (
            <div className="no-selection">
              <p>Select a career to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CareerRecommendations;

/**
 * Skill Gap Component
 * Visualizes missing skills and learning requirements
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { careerAPI } from '../../services/api';
import '../../styles/SkillGap.css';

export const SkillGap = () => {
  const navigate = useNavigate();
  const [selectedCareer, setSelectedCareer] = useState('');
  const [skillGapData, setSkillGapData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [planCreated, setPlanCreated] = useState(false);

  const careers = [
    'Software Engineer',
    'Data Scientist',
    'DevOps Engineer',
    'Product Manager',
    'UX/UI Designer',
  ];

  const handleAnalyzeGap = async () => {
    if (!selectedCareer) return;

    try {
      setLoading(true);
      setError(null);
      const res = await careerAPI.getSkillGap(selectedCareer);
      setSkillGapData(res.data);
      setPlanCreated(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze skill gap');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLearningPlan = () => {
    if (!skillGapData) return;

    try {
      // Create a learning plan with priority tasks
      const learningPlan = {
        career: selectedCareer,
        totalDuration: '6-12 months',
        skillsToLearn: skillGapData.gap_skills || [],
        estimatedCost: '$500-$2000',
        resources: [
          'Online Courses: Udemy, Coursera, Pluralsight',
          'Books & Documentation',
          'Practice Projects & GitHub Portfolio',
          'Mentorship Programs',
          'Community Forums & Networking'
        ],
        milestones: [
          { month: 2, goal: 'Complete 1-2 foundational courses' },
          { month: 4, goal: 'Build first project' },
          { month: 6, goal: 'Complete intermediate courses' },
          { month: 9, goal: 'Build portfolio project' },
          { month: 12, goal: 'Ready for job market' }
        ]
      };

      const planContent = `
PERSONALIZED LEARNING PLAN
==========================
Career Target: ${learningPlan.career}
Estimated Duration: ${learningPlan.totalDuration}

SKILLS TO DEVELOP:
${learningPlan.skillsToLearn.map((skill, i) => `${i + 1}. ${typeof skill === 'string' ? skill : skill.skill}`).join('\n')}

LEARNING RESOURCES:
${learningPlan.resources.map(res => `• ${res}`).join('\n')}

MILESTONES:
${learningPlan.milestones.map(m => `Month ${m.month}: ${m.goal}`).join('\n')}

Estimated Investment: ${learningPlan.estimatedCost}

Good luck on your learning journey!
      `;

      const element = document.createElement('a');
      element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(planContent));
      element.setAttribute('download', `${selectedCareer}-learning-plan.txt`);
      element.style.display = 'none';
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);

      setPlanCreated(true);
      setTimeout(() => setPlanCreated(false), 3000);
    } catch (err) {
      alert('Failed to create learning plan');
    }
  };

  const handleViewRoadmap = () => {
    if (selectedCareer) {
      const userSkills = Array.isArray(skillGapData?.user_skills)
        ? skillGapData.user_skills.filter((item) => typeof item === 'string').map((item) => item.trim()).filter(Boolean)
        : [];

      const gapSkills = Array.isArray(skillGapData?.gap_skills)
        ? skillGapData.gap_skills
            .map((item) => (typeof item === 'string' ? item : item?.skill || ''))
            .map((item) => item.trim())
            .filter(Boolean)
        : [];

      const params = new URLSearchParams({
        career: selectedCareer,
        skills: userSkills.join(','),
        gaps: gapSkills.join(',')
      });

      navigate(`/roadmap?${params.toString()}`);
    }
  };

  return (
    <div className="skillgap-container">
      <header className="skillgap-header">
        <h1>Skill Gap Analysis</h1>
        <p>Identify skills you need to develop for your target career</p>
      </header>

      <div className="skillgap-selectors">
        <select
          value={selectedCareer}
          onChange={(e) => setSelectedCareer(e.target.value)}
          className="career-selector"
        >
          <option value="">Select a career...</option>
          {careers.map((career) => (
            <option key={career} value={career}>
              {career}
            </option>
          ))}
        </select>
        <button
          onClick={handleAnalyzeGap}
          disabled={!selectedCareer || loading}
          className="btn btn-primary"
        >
          {loading ? 'Analyzing...' : 'Analyze Gap'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {skillGapData && (
        <div className="skillgap-results">
          <section className="gap-overview">
            <div className="progress-card">
              <h3>Overall Match</h3>
              <div className="circular-progress">
                <svg viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" className="progress-background" />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    className="progress-fill"
                    style={{
                      strokeDasharray: `${((skillGapData.skill_match_percentage || 75) / 100) * 314} 314`,
                    }}
                  />
                </svg>
                <div className="progress-text">
                  {skillGapData.skill_match_percentage || 75}%
                </div>
              </div>
            </div>
          </section>

          <section className="current-skills">
            <h2>Your Current Skills</h2>
            <div className="skills-grid">
              {(skillGapData.user_skills || []).map((skill, i) => (
                <div key={i} className="skill-badge current">
                  <span className="checkmark">✓</span>
                  {skill}
                </div>
              ))}
            </div>
          </section>

          {(skillGapData.gap_skills || skillGapData.missing_skills || []).length > 0 && (
            <section className="missing-skills">
              <h2>Skills to Develop</h2>
              <div className="skills-table">
                <div className="table-header">
                  <div className="col-skill">Skill</div>
                  <div className="col-importance">Importance</div>
                  <div className="col-time">Est. Learning Time</div>
                </div>
                {(skillGapData.gap_skills || []).map((skill, i) => (
                  <div key={i} className="table-row">
                    <div className="col-skill">
                      <span className="skill-name">{typeof skill === 'string' ? skill : skill.skill}</span>
                    </div>
                    <div className="col-importance">
                      <span className={`importance-badge ${skill.importance || 'high'}`}>
                        {(skill.importance || 'HIGH').toUpperCase()}
                      </span>
                    </div>
                    <div className="col-time">{skill.estimated_time_to_learn || '3-6 months'}</div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="actions">
            <button className="btn btn-primary" onClick={handleCreateLearningPlan}>
              {planCreated ? '✓ Plan Created!' : 'Create Learning Plan'}
            </button>
            <button className="btn btn-secondary" onClick={handleViewRoadmap}>View Roadmap</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SkillGap;

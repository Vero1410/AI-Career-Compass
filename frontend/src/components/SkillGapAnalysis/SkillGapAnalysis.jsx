/**
 * SkillGapAnalysis Dashboard Component
 * Comprehensive skill gap analysis with modern UI
 * Replaces browser alert() with interactive dashboard
 */

import React, { useState, useEffect } from 'react';
import { Card } from './Card';
import { ProgressBar } from './ProgressBar';
import { SkillCard } from './SkillCard';
import { LoadingSpinner } from './LoadingSpinner';

export const SkillGapAnalysis = ({ 
  careerField = 'Not Specified',
  currentSkills = [],
  requiredSkills = [],
  onClose = null,
  onAddSkill = null
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const [analysisData, setAnalysisData] = useState(null);

  useEffect(() => {
    // Simulate analysis loading
    const timer = setTimeout(() => {
      const analysis = calculateSkillGaps();
      setAnalysisData(analysis);
      setIsLoading(false);
    }, 1200);

    return () => clearTimeout(timer);
  }, [currentSkills, requiredSkills]);

  const calculateSkillGaps = () => {
    // Normalize skill names for comparison (case-insensitive)
    const currentSkillNames = currentSkills.map(s => 
      (typeof s === 'string' ? s : s.skill_name || s.name).toLowerCase()
    );
    
    const required = requiredSkills.map(s => 
      typeof s === 'string' ? { name: s, level: 'intermediate' } : s
    );

    // Find matching and missing skills
    const strengths = required.filter(skill =>
      currentSkillNames.includes(skill.name.toLowerCase())
    );

    const gaps = required.filter(skill =>
      !currentSkillNames.includes(skill.name.toLowerCase())
    );

    // Calculate match percentage
    const matchPercentage = required.length > 0 
      ? Math.round((strengths.length / required.length) * 100)
      : 0;

    // Create learning path (recommended order to learn missing skills)
    const learningPath = gaps.map((skill, idx) => ({
      ...skill,
      step: idx + 1,
      estimatedWeeks: 2 + Math.random() * 6 // 2-8 weeks estimate
    }));

    return {
      matchPercentage,
      totalSkills: required.length,
      currentSkillsCount: currentSkills.length,
      strengths,
      gaps,
      learningPath
    };
  };

  if (isLoading) {
    return (
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
        padding: '32px',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <LoadingSpinner message="Analyzing your skills..." />
      </div>
    );
  }

  if (!analysisData) {
    return (
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
        padding: '32px',
        textAlign: 'center'
      }}>
        <p style={{ color: '#dc2626', fontWeight: '600' }}>
          Unable to analyze skills. Please try again.
        </p>
      </div>
    );
  }

  const containerStyle = {
    minHeight: '100vh',
    background: 'linear-gradient(to bottom right, #f8fafc, #f1f5f9)',
    padding: '24px',
    animation: 'fadeIn 0.6s ease-out'
  };

  const maxWidthStyle = {
    maxWidth: '1400px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '32px'
  };

  const headerTextStyle = {
    flex: 1
  };

  const titleStyle = {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#1f2937',
    margin: '0 0 8px 0'
  };

  const subtitleStyle = {
    color: '#4b5563',
    margin: 0,
    fontSize: '14px'
  };

  const careerNameStyle = {
    fontWeight: '600',
    color: '#2563eb'
  };

  const closeButtonStyle = {
    padding: '8px 16px',
    backgroundColor: 'transparent',
    color: '#4b5563',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontSize: '14px'
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px'
  };

  const gridStyle3 = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '12px'
  };

  const footerStyle = {
    display: 'flex',
    flexDirection: 'row',
    gap: '16px',
    justifyContent: 'center',
    marginTop: '24px',
    flexWrap: 'wrap'
  };

  const buttonStyle = (variant = 'primary') => ({
    padding: '12px 24px',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontSize: '14px',
    ...(variant === 'primary' && {
      background: 'linear-gradient(135deg, #10b981, #059669)',
      color: 'white'
    }),
    ...(variant === 'secondary' && {
      backgroundColor: '#e5e7eb',
      color: '#1f2937'
    })
  });

  const learningPathItemStyle = {
    padding: '16px',
    backgroundColor: 'white',
    borderLeft: '4px solid #3b82f6',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: '16px'
  };

  const stepBadgeStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#3b82f6',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '12px',
    minWidth: '32px'
  };

  const learningItemContentStyle = {
    flex: 1
  };

  const skillNameStyle = {
    fontWeight: '600',
    color: '#1f2937',
    margin: '0 0 4px 0',
    fontSize: '14px'
  };

  const levelStyle = {
    fontSize: '12px',
    color: '#4b5563',
    margin: 0
  };

  const tipsStyle = {
    marginTop: '24px',
    padding: '16px',
    background: 'linear-gradient(135deg, #eff6ff, #f3e8ff)',
    borderRadius: '8px',
    border: '2px solid #93c5fd'
  };

  const tipsHeaderStyle = {
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: '8px',
    fontSize: '14px'
  };

  const tipsListStyle = {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  };

  const tipsItemStyle = {
    fontSize: '12px',
    color: '#1f2937',
    margin: 0
  };

  return (
    <div style={containerStyle}>
      <div style={maxWidthStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <div style={headerTextStyle}>
            <h1 style={titleStyle}>📊 Skill Gap Analysis</h1>
            <p style={subtitleStyle}>
              Career Path: <span style={careerNameStyle}>{careerField}</span>
            </p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              style={closeButtonStyle}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#fee2e2';
                e.target.style.color = '#991b1b';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#4b5563';
              }}
              title="Close analysis"
            >
              ✕ Close
            </button>
          )}
        </div>

        {/* Summary Cards */}
        <div style={gridStyle}>
          <Card
            icon="📈"
            title="Current Skills"
            subtitle="In your profile"
            variant="info"
          >
            <div style={{
              fontSize: '32px',
              fontWeight: 'bold',
              color: '#2563eb'
            }}>
              {analysisData.currentSkillsCount}
            </div>
          </Card>

          <Card
            icon="🎯"
            title="Target Skills"
            subtitle="For this role"
            variant="warning"
          >
            <div style={{
              fontSize: '32px',
              fontWeight: 'bold',
              color: '#f59e0b'
            }}>
              {analysisData.totalSkills}
            </div>
          </Card>

          <Card
            icon="⭐"
            title="Match Score"
            subtitle="Career alignment"
            variant={analysisData.matchPercentage >= 70 ? 'success' : 'warning'}
          >
            <div style={{
              fontSize: '32px',
              fontWeight: 'bold',
              color: '#15803d'
            }}>
              {analysisData.matchPercentage}%
            </div>
          </Card>
        </div>

        {/* Match Progress */}
        <Card
          icon="📊"
          title="Overall Match Progress"
          variant="default"
        >
          <ProgressBar 
            percentage={analysisData.matchPercentage}
            label="Career Alignment"
          />
          <p style={{
            fontSize: '12px',
            color: '#4b5563',
            marginTop: '16px',
            margin: '16px 0 0 0'
          }}>
            {analysisData.matchPercentage >= 80
              ? "✨ Excellent! You're well-prepared for this role."
              : analysisData.matchPercentage >= 60
              ? "🎯 Good foundation. Focus on gap areas to boost alignment."
              : analysisData.matchPercentage >= 40
              ? "📈 Make progress! Learn the missing skills for better fit."
              : "🚀 Great opportunity to grow! Start with recommended learning path."}
          </p>
        </Card>

        {/* Strengths Section */}
        <Card
          icon="💪"
          title="Your Strengths"
          subtitle={`${analysisData.strengths.length} matching skills`}
          variant="success"
        >
          {analysisData.strengths.length > 0 ? (
            <div style={gridStyle3}>
              {analysisData.strengths.map((skill, idx) => (
                <div key={idx} style={{
                  animation: `slideIn 0.5s ease-out`,
                  animationDelay: `${idx * 50}ms`,
                  animationFillMode: 'both'
                }}>
                  <SkillCard
                    skillName={skill.name}
                    proficiency={skill.level || 'intermediate'}
                    isGap={false}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              paddingTop: '24px',
              paddingBottom: '24px',
              color: '#4b5563'
            }}>
              <p style={{ fontSize: '16px', margin: 0 }}>No matching skills yet</p>
              <p style={{ fontSize: '12px', margin: '4px 0 0 0' }}>
                Start building skills from the recommended learning path below
              </p>
            </div>
          )}
        </Card>

        {/* Gaps Section */}
        <Card
          icon="📚"
          title="Missing Skills / Gaps"
          subtitle={`${analysisData.gaps.length} skills to develop`}
          variant={analysisData.gaps.length > 0 ? 'warning' : 'success'}
        >
          {analysisData.gaps.length > 0 ? (
            <div style={gridStyle3}>
              {analysisData.gaps.map((skill, idx) => (
                <div key={idx} style={{
                  animation: `slideIn 0.5s ease-out`,
                  animationDelay: `${idx * 50}ms`,
                  animationFillMode: 'both'
                }}>
                  <SkillCard
                    skillName={skill.name}
                    proficiency={skill.level || 'intermediate'}
                    isGap={true}
                    onAdd={onAddSkill ? () => onAddSkill(skill) : null}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              textAlign: 'center',
              paddingTop: '24px',
              paddingBottom: '24px',
              color: '#4b5563'
            }}>
              <p style={{ fontSize: '16px', margin: 0 }}>✨ You have all the required skills!</p>
              <p style={{ fontSize: '12px', margin: '4px 0 0 0' }}>
                Great job! Continue maintaining and advancing your expertise.
              </p>
            </div>
          )}
        </Card>

        {/* Learning Roadmap */}
        {analysisData.learningPath.length > 0 && (
          <Card
            icon="🗺️"
            title="Recommended Learning Path"
            subtitle="Build skills in suggested order"
            variant="info"
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {analysisData.learningPath.map((skill, idx) => (
                <div
                  key={idx}
                  style={{
                    ...learningPathItemStyle,
                    animation: `slideIn 0.5s ease-out`,
                    animationDelay: `${idx * 80}ms`,
                    animationFillMode: 'both'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)';
                  }}
                >
                  <div style={{ display: 'flex', gap: '12px', flex: 1 }}>
                    <div style={stepBadgeStyle}>{skill.step}</div>
                    <div style={learningItemContentStyle}>
                      <p style={skillNameStyle}>{skill.name}</p>
                      <p style={levelStyle}>
                        Target Level: <span style={{ fontWeight: '500' }}>
                          {skill.level.charAt(0).toUpperCase() + skill.level.slice(1)}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '11px', color: '#4b5563', margin: 0 }}>
                      Estimated Time
                    </p>
                    <p style={{
                      fontWeight: '600',
                      color: '#2563eb',
                      margin: 0,
                      fontSize: '14px'
                    }}>
                      {Math.round(skill.estimatedWeeks)}w
                    </p>
                  </div>
                </div>
              ))}

              <div style={tipsStyle}>
                <h4 style={tipsHeaderStyle}>📋 Learning Tips</h4>
                <ul style={tipsListStyle}>
                  <li style={tipsItemStyle}>✓ Follow the recommended order for optimal learning progression</li>
                  <li style={tipsItemStyle}>✓ Use online courses, projects, and hands-on practice</li>
                  <li style={tipsItemStyle}>✓ Update your profile as you acquire new skills</li>
                  <li style={tipsItemStyle}>✓ Aim to reach "Advanced" level in core skills</li>
                </ul>
              </div>
            </div>
          </Card>
        )}

        {/* Footer Actions */}
        <div style={footerStyle}>
          {onAddSkill && analysisData.gaps.length > 0 && (
            <button
              onClick={() => analysisData.gaps.forEach(skill => onAddSkill(skill))}
              style={buttonStyle('primary')}
              onMouseEnter={(e) => {
                e.target.style.transform = 'scale(1.05)';
                e.target.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'scale(1)';
                e.target.style.boxShadow = 'none';
              }}
            >
              ✅ Add All Missing Skills
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              style={buttonStyle('secondary')}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#d1d5db';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#e5e7eb';
              }}
            >
              ← Back to Dashboard
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default SkillGapAnalysis;

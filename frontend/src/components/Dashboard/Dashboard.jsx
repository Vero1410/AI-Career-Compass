/**
 * Dashboard Component
 * Modern full-width SaaS-style dashboard
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { analyzeAssessmentProfile } from '../../utils/assessmentAnalytics';
import { profileManager } from '../../utils/profileManager';
import '../../styles/Dashboard.css';

// Utility Components
const SummaryCard = ({ title, value, subtitle }) => (
  <div className="summary-card">
    <p className="summary-label">{title}</p>
    <p className="summary-value">{value}</p>
    {subtitle && <p className="summary-subtitle">{subtitle}</p>}
  </div>
);

const ProgressBar = ({ label, value }) => {
  const getTone = (v) => (v >= 75 ? 'strong' : v >= 50 ? 'moderate' : 'weak');
  return (
    <div className="progress-row">
      <div className="progress-row-head">
        <span className="progress-label">{label}</span>
        <span className="progress-value">{value}%</span>
      </div>
      <div className="progress-track">
        <div className={`progress-fill ${getTone(value)}`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
};

const SkillTag = ({ children }) => <span className="skill-tag">{children}</span>;

const Card = ({ title, className = '', children, action }) => (
  <section className={`dashboard-card ${className}`}>
    {(title || action) && (
      <header className="card-header">
        {title && <h3 className="card-title">{title}</h3>}
        {action}
      </header>
    )}
    <div className="card-body">{children}</div>
  </section>
);

const EmptyStateCard = ({ navigate }) => (
  <Card className="empty-state-card">
    <div className="empty-state-content">
      <h2>Welcome to Your Dashboard</h2>
      <p>Take your first skill assessment to see personalized recommendations, career insights, and a customized learning roadmap.</p>
      <button type="button" className="btn-primary" onClick={() => navigate('/assessments')}>
        Start Your First Assessment
      </button>
    </div>
  </Card>
);

export const Dashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = () => {
    try {
      setLoading(true);
      const profile = profileManager.loadProfile();
      setUserProfile(profile);
      
      const analysis = analyzeAssessmentProfile();
      setDashboardData(analysis);
    } catch (err) {
      console.error('Error loading dashboard:', err);
      setDashboardData(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dashboard-loading">Loading dashboard...</div>;
  }

  // No assessment data yet
  if (!dashboardData || !dashboardData.hasData) {
    return (
      <div className="dashboard-full-width">
        <main className="dashboard-main">
          <EmptyStateCard navigate={navigate} />
        </main>
      </div>
    );
  }

  const { skills, level, recommendations, careerMatch, profile, roadmapItems, skillGaps, assessmentResults } = dashboardData;

  const topRec = recommendations[0] || {};
  const skillProgress = skills.slice(0, 5).map((skill) => ({
    name: skill.skill_name,
    value: skill.score || 60
  }));

  const summaryCards = [
    { title: 'Career Match', value: `${careerMatch}%` },
    { title: 'Skills Tracked', value: `${skills.length}` },
    { title: 'Assessments Taken', value: `${Object.keys(assessmentResults).length}` },
    { title: 'Current Level', value: level }
  ];

  return (
    <div className="dashboard-full-width">
      <main className="dashboard-main">
        {/* Summary Cards Section */}
        <div className="summary-grid">
          {summaryCards.map((card) => (
            <SummaryCard key={card.title} title={card.title} value={card.value} />
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="dashboard-grid">
          {/* Career Summary Card */}
          <Card title="Career Summary" className="card-span-2">
            <div className="career-summary">
              <div className="career-info">
                <div className="info-group">
                  <p className="info-label">Recommended Role</p>
                  <p className="info-value">{topRec.career || profile?.career_field || 'Explore careers'}</p>
                </div>
                <div className="info-group">
                  <p className="info-label">Your Level</p>
                  <p className="info-value">{level}</p>
                </div>
                <p className="career-insight">{topRec.explanation || 'Complete more assessments to unlock detailed recommendations.'}</p>
              </div>
              <div className="career-match-circle">
                <svg className="progress-ring" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="55" className="progress-ring-bg" />
                  <circle cx="60" cy="60" r="55" className="progress-ring-fill" style={{ '--progress': careerMatch }} />
                </svg>
                <div className="match-text">
                  <span className="match-value">{careerMatch}%</span>
                  <span className="match-label">Match</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Skill Progress */}
          <Card title="Skill Progress">
            <div className="skills-progress">
              {skillProgress.length === 0 ? (
                <p className="empty-text">Complete assessments to see your skill progress.</p>
              ) : (
                skillProgress.map((skill) => <ProgressBar key={skill.name} label={skill.name} value={skill.value} />)
              )}
            </div>
          </Card>

          {/* Skill Gaps */}
          <Card title="Skills to Develop">
            <div className="skill-gaps-tags">
              {skillGaps.length === 0 ? (
                <p className="empty-text">No gaps detected. You're doing great!</p>
              ) : (
                skillGaps.slice(0, 6).map((gap) => <SkillTag key={gap.name}>{gap.name}</SkillTag>)
              )}
            </div>
          </Card>

          {/* Learning Roadmap Preview */}
          <Card
            title="Learning Roadmap"
            action={
              <button type="button" className="btn-link" onClick={() => navigate('/roadmap')}>
                View All →
              </button>
            }
          >
            <div className="roadmap-preview">
              {roadmapItems.length === 0 ? (
                <p className="empty-text">Roadmap items will appear after assessment.</p>
              ) : (
                roadmapItems.slice(0, 3).map((item) => (
                  <div key={item.title} className="roadmap-item">
                    <span className="roadmap-title">{item.title}</span>
                    <span className={`status-badge status-${item.status.toLowerCase()}`}>{item.status}</span>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* AI Insights */}
          <Card title="AI Insights" className="card-span-2">
            <div className="insights-box">
              <p>
                {skillGaps.length > 0
                  ? `📊 Focus on developing **${skillGaps[0]?.name}** skills to accelerate your career growth. This skill is highly valued in your target roles.`
                  : '✨ You\'re making excellent progress! Keep challenging yourself with more assessments and expand your skill set.'}
              </p>
              <button type="button" className="btn-secondary" onClick={() => navigate('/roadmap')}>
                Start Learning →
              </button>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

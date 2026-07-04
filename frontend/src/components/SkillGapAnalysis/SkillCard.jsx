/**
 * Reusable SkillCard Component
 * Displays individual skill with proficiency level and visual indicators
 */

import React from 'react';

const proficiencyColors = {
  beginner: { bg: '#fee2e2', text: '#991b1b', bar: '#ef4444' },
  intermediate: { bg: '#fef3c7', text: '#92400e', bar: '#f59e0b' },
  advanced: { bg: '#dbeafe', text: '#1e40af', bar: '#3b82f6' },
  expert: { bg: '#dcfce7', text: '#15803d', bar: '#22c55e' }
};

export const SkillCard = ({ skillName, proficiency, isGap = false, onAdd = null }) => {
  const colors = proficiencyColors[proficiency] || proficiencyColors.intermediate;

  const containerStyle = {
    transition: 'all 0.3s ease',
    transform: 'scale(1)',
    opacity: isGap ? 0.85 : 1
  };

  const cardStyle = {
    padding: '12px',
    borderRadius: '8px',
    border: `2px solid ${colors.bar}`,
    backgroundColor: colors.bg,
    cursor: 'default'
  };

  const contentStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '8px'
  };

  const infoStyle = {
    flex: 1,
    minWidth: 0
  };

  const nameStyle = {
    fontWeight: 'bold',
    color: colors.text,
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap'
  };

  const barContainerStyle = {
    width: '100%',
    backgroundColor: '#e5e7eb',
    borderRadius: '9999px',
    height: '8px',
    marginTop: '4px'
  };

  const barFillStyle = {
    height: '8px',
    borderRadius: '9999px',
    backgroundColor: colors.bar,
    transition: 'all 0.5s ease',
    width: `${
      proficiency === 'beginner'
        ? 25
        : proficiency === 'intermediate'
        ? 50
        : proficiency === 'advanced'
        ? 75
        : 100
    }%`
  };

  const levelStyle = {
    fontSize: '11px',
    marginTop: '4px',
    color: colors.text,
    fontWeight: '500'
  };

  const addButtonStyle = {
    padding: '6px 10px',
    fontSize: '11px',
    fontWeight: '600',
    color: 'white',
    backgroundColor: '#3b82f6',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap'
  };

  const iconStyle = {
    fontSize: '18px',
    flexShrink: 0
  };

  return (
    <div
      style={containerStyle}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'scale(1.05)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'scale(1)';
      }}
    >
      <div style={cardStyle}>
        <div style={contentStyle}>
          <div style={infoStyle}>
            <p style={nameStyle}>{skillName}</p>
            <div style={barContainerStyle}>
              <div style={barFillStyle}></div>
            </div>
            <p style={levelStyle}>
              {proficiency.charAt(0).toUpperCase() + proficiency.slice(1)}
            </p>
          </div>
          {onAdd && !isGap && (
            <button
              onClick={onAdd}
              style={addButtonStyle}
              title="Add this skill to your profile"
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#2563eb';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#3b82f6';
              }}
            >
              + Add
            </button>
          )}
          {isGap && (
            <span style={iconStyle}>📚</span>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Reusable ProgressBar Component
 * Displays match percentage with animated progress bar
 */

import React, { useState, useEffect } from 'react';

export const ProgressBar = ({ percentage, label = 'Match' }) => {
  const [displayPercentage, setDisplayPercentage] = useState(0);

  useEffect(() => {
    // Animate from 0 to percentage
    const timer = setTimeout(() => {
      setDisplayPercentage(percentage);
    }, 100);
    return () => clearTimeout(timer);
  }, [percentage]);

  const getColors = () => {
    if (percentage >= 80) return { bar: '#22c55e', text: '#15803d', message: '✨ Excellent match' };
    if (percentage >= 60) return { bar: '#3b82f6', text: '#1e40af', message: '🎯 Good match' };
    if (percentage >= 40) return { bar: '#f59e0b', text: '#92400e', message: '📈 Room for growth' };
    return { bar: '#ef4444', text: '#991b1b', message: '🚀 Ready to learn' };
  };

  const colors = getColors();

  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  };

  const labelStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px'
  };

  const labelTextStyle = {
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151'
  };

  const percentageStyle = {
    fontSize: '24px',
    fontWeight: 'bold',
    color: colors.text
  };

  const barContainerStyle = {
    width: '100%',
    backgroundColor: '#e5e7eb',
    borderRadius: '9999px',
    height: '16px',
    overflow: 'hidden',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
  };

  const barFillStyle = {
    height: '16px',
    borderRadius: '9999px',
    backgroundColor: colors.bar,
    transition: 'width 1s ease-out',
    width: `${displayPercentage}%`,
    boxShadow: `0 0 12px ${colors.bar}40`
  };

  const messageStyle = {
    fontSize: '12px',
    color: '#6b7280',
    textAlign: 'center',
    marginTop: '8px'
  };

  return (
    <div style={containerStyle}>
      <div style={labelStyle}>
        <span style={labelTextStyle}>{label}</span>
        <span style={percentageStyle}>{displayPercentage}%</span>
      </div>
      <div style={barContainerStyle}>
        <div style={barFillStyle}></div>
      </div>
      <div style={messageStyle}>{colors.message}</div>
    </div>
  );
};

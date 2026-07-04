/**
 * Reusable Card Component
 * Displays content in a modern card layout with optional icon
 */

import React from 'react';

const variantStyles = {
  default: { bg: '#fff', border: '#e0e0e0' },
  success: { bg: '#f0fdf4', border: '#86efac' },
  warning: { bg: '#fffbeb', border: '#fcd34d' },
  info: { bg: '#eff6ff', border: '#93c5fd' },
  danger: { bg: '#fef2f2', border: '#fca5a5' }
};

export const Card = ({ 
  icon = null, 
  title, 
  subtitle = null, 
  children, 
  className = '',
  variant = 'default' // default, success, warning, info, danger
}) => {
  const colors = variantStyles[variant];

  const style = {
    padding: '24px',
    borderRadius: '12px',
    border: `2px solid ${colors.border}`,
    backgroundColor: colors.bg,
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease',
    transform: 'translateY(0)',
    cursor: 'default'
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px'
  };

  const titleStyle = {
    margin: 0,
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#1f2937'
  };

  const subtitleStyle = {
    margin: '4px 0 0 0',
    fontSize: '13px',
    color: '#6b7280'
  };

  const iconStyle = {
    fontSize: '28px',
    minWidth: '28px'
  };

  const contentStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  };

  return (
    <div
      style={style}
      className={className}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 12px 24px rgba(0,0,0,0.15)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
      }}
    >
      {(icon || title) && (
        <div style={headerStyle}>
          {icon && <span style={iconStyle}>{icon}</span>}
          <div>
            <h3 style={titleStyle}>{title}</h3>
            {subtitle && <p style={subtitleStyle}>{subtitle}</p>}
          </div>
        </div>
      )}
      <div style={contentStyle}>{children}</div>
    </div>
  );
};


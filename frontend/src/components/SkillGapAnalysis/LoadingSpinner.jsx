/**
 * LoadingSpinner Component
 * Displays an animated loading spinner
 */

import React from 'react';

export const LoadingSpinner = ({ message = 'Analyzing skills...' }) => {
  const containerStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '384px',
    gap: '16px'
  };

  const spinnerStyle = {
    position: 'relative',
    width: '80px',
    height: '80px'
  };

  const bgCircleStyle = {
    position: 'absolute',
    inset: 0,
    borderRadius: '9999px',
    border: '4px solid #e5e7eb'
  };

  const animatingCircleStyle = {
    position: 'absolute',
    inset: 0,
    borderRadius: '9999px',
    border: '4px solid transparent',
    borderTopColor: '#3b82f6',
    borderRightColor: '#a855f7',
    animation: 'rotate 1.5s linear infinite'
  };

  const messageStyle = {
    color: '#4b5563',
    fontWeight: '500',
    textAlign: 'center'
  };

  const dotsStyle = {
    display: 'flex',
    gap: '4px'
  };

  const dotStyle = (delay) => ({
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    animation: `bounce 1.4s infinite`,
    animationDelay: `${delay}s`
  });

  return (
    <div style={containerStyle}>
      <div style={spinnerStyle}>
        <div style={bgCircleStyle}></div>
        <div style={animatingCircleStyle}></div>
      </div>
      <p style={messageStyle}>{message}</p>
      <div style={dotsStyle}>
        <div style={{ ...dotStyle('0s'), backgroundColor: '#3b82f6' }}></div>
        <div style={{ ...dotStyle('0.2s'), backgroundColor: '#a855f7' }}></div>
        <div style={{ ...dotStyle('0.4s'), backgroundColor: '#ec4899' }}></div>
      </div>

      <style>{`
        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes bounce {
          0%, 80%, 100% {
            opacity: 0.3;
            transform: translateY(0);
          }
          40% {
            opacity: 1;
            transform: translateY(-8px);
          }
        }
      `}</style>
    </div>
  );
};

/**
 * Login/Register Page
 * Handles user authentication with flexible demo mode
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import '../styles/Auth.css';

export const Login = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!isLogin) {
      if (!fullName.trim()) {
        setLoading(false);
        setError('Full name is required to create an account.');
        return;
      }

      if (password !== confirmPassword) {
        setLoading(false);
        setError('Passwords do not match.');
        return;
      }
    }

    try {
      let response;
      if (isLogin) {
        response = await authAPI.login(email, password);
      } else {
        response = await authAPI.register(email, password, fullName);
      }

      const responseUser = response.data.user || {};
      const normalizedUser = {
        ...responseUser,
        fullName: responseUser.fullName || responseUser.full_name || ''
      };

      localStorage.setItem('authToken', response.data.token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));

      setSuccess(response.data.message);
      onLogin(normalizedUser);

      // Small delay to show success message
      setTimeout(() => {
        navigate('/profile-setup');
      }, 1000);

    } catch (err) {
      const errorMessage = err.response?.data?.error || 'Something went wrong. Please try again.';
      setError(errorMessage);

      // If it's a demo mode message, treat it as success
      if (errorMessage.includes('Demo Mode') || errorMessage.includes('Welcome')) {
        setSuccess('Welcome! You are now logged in.');
        const demoUser = {
          id: Date.now(),
          email: email,
          fullName: fullName || email.split('@')[0].split(/[._-]/).map(word =>
            word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
          ).join(' ')
        };
        localStorage.setItem('authToken', 'demo-token-' + Date.now());
        localStorage.setItem('user', JSON.stringify(demoUser));
        onLogin(demoUser);
        setTimeout(() => navigate('/profile-setup'), 1500);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoType = 'default') => {
    let demoUser;

    switch (demoType) {
      case 'developer':
        demoUser = {
          id: 2,
          email: 'john.developer@example.com',
          fullName: 'John Developer'
        };
        setEmail('john.developer@example.com');
        setPassword('password123');
        break;
      case 'designer':
        demoUser = {
          id: 3,
          email: 'sarah.designer@example.com',
          fullName: 'Sarah Designer'
        };
        setEmail('sarah.designer@example.com');
        setPassword('password123');
        break;
      case 'manager':
        demoUser = {
          id: 4,
          email: 'mike.manager@example.com',
          fullName: 'Mike Manager'
        };
        setEmail('mike.manager@example.com');
        setPassword('password123');
        break;
      default:
        demoUser = {
          id: 1,
          email: 'demo@example.com',
          fullName: 'Demo User'
        };
        setEmail('demo@example.com');
        setPassword('password123');
    }

    localStorage.setItem('authToken', 'demo-token-' + Date.now());
    localStorage.setItem('user', JSON.stringify(demoUser));
    onLogin(demoUser);
    navigate('/profile-setup');
  };

  const fillDemoCredentials = (type) => {
    switch (type) {
      case 'developer':
        setEmail('john.developer@example.com');
        setPassword('password123');
        setFullName('John Developer');
        break;
      case 'designer':
        setEmail('sarah.designer@example.com');
        setPassword('password123');
        setFullName('Sarah Designer');
        break;
      case 'manager':
        setEmail('mike.manager@example.com');
        setPassword('password123');
        setFullName('Mike Manager');
        break;
      default:
        setEmail('demo@example.com');
        setPassword('password123');
        setFullName('Demo User');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h1>🎯 AI Career Compass</h1>
        <p className="auth-subtitle">Your Personalized Career Guide</p>

        <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
          <button
            type="button"
            className={`auth-mode-tab ${isLogin ? 'active' : ''}`}
            onClick={() => {
              setIsLogin(true);
              setError('');
              setSuccess('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`auth-mode-tab ${!isLogin ? 'active' : ''}`}
            onClick={() => {
              setIsLogin(false);
              setError('');
              setSuccess('');
            }}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <h2>{isLogin ? 'Welcome Back!' : 'Create Your Account'}</h2>

          {error && <div className="auth-error">{error}</div>}
          {success && <div className="auth-success">{success}</div>}

          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                required={!isLogin}
              />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password (min 6 characters)"
              required
              minLength="6"
            />
          </div>

          {!isLogin && (
            <div className="form-group">
              <label>Confirm Password</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                required={!isLogin}
                minLength="6"
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {isLogin && (
          <>
            <div className="auth-divider">
              <span>OR</span>
            </div>

            <div className="demo-section">
              <h3>Try Demo Accounts</h3>
              <div className="demo-buttons">
                <button onClick={() => handleDemoLogin('default')} className="btn btn-demo">
                  🚀 Quick Demo
                </button>
                <button onClick={() => handleDemoLogin('developer')} className="btn btn-demo">
                  💻 Developer
                </button>
                <button onClick={() => handleDemoLogin('designer')} className="btn btn-demo">
                  🎨 Designer
                </button>
                <button onClick={() => handleDemoLogin('manager')} className="btn btn-demo">
                  📊 Manager
                </button>
              </div>

              <div className="demo-fill-buttons">
                <p>Or fill credentials:</p>
                <div className="fill-buttons">
                  <button onClick={() => fillDemoCredentials('default')} className="btn btn-outline">
                    Demo User
                  </button>
                  <button onClick={() => fillDemoCredentials('developer')} className="btn btn-outline">
                    Developer
                  </button>
                  <button onClick={() => fillDemoCredentials('designer')} className="btn btn-outline">
                    Designer
                  </button>
                  <button onClick={() => fillDemoCredentials('manager')} className="btn btn-outline">
                    Manager
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="auth-toggle">
          <p>
            {isLogin ? "New here? " : 'Already have an account? '}
            <button
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
                setSuccess('');
              }}
              className="auth-link"
            >
              {isLogin ? 'Create Account' : 'Sign In'}
            </button>
          </p>
        </div>

        <div className="welcome-message">
          <h4>✨ Welcome to AI Career Compass!</h4>
          <p>Get personalized career recommendations powered by AI</p>
          <ul>
            <li>🎯 Discover your ideal career path</li>
            <li>📊 Analyze skill gaps and get learning recommendations</li>
            <li>🗺️ Follow structured learning roadmaps</li>
            <li>💼 Connect with career opportunities</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Login;

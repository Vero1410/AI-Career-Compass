/**
 * Main App Component
 * Routes and layout
 */

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import Dashboard from './components/Dashboard/Dashboard';
import { CareerRecommendations } from './components/CareerRecommendations/CareerRecommendations';
import { Roadmap } from './components/Roadmap/Roadmap';
import SkillAssessment from './components/SkillAssessment/SkillAssessment';
import Profile from './components/Profile/Profile';
import ProfileSetup from './components/Onboarding/ProfileSetup';
import Login from './pages/Login';
import './App.css';

function AppContent() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePath, setActivePath] = useState(localStorage.getItem('activeNavPath') || '/');
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const currentPath = location.pathname || '/';
    setActivePath(currentPath);
    localStorage.setItem('activeNavPath', currentPath);
  }, [location.pathname]);

  useEffect(() => {
    // Check if user is already logged in
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!event.target.closest('.profile-menu')) {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    return () => document.removeEventListener('mousedown', closeOnOutsideClick);
  }, []);

  useEffect(() => {
    if (!loading || user) {
      return;
    }

    const savedPath = localStorage.getItem('activeNavPath');
    const validPaths = ['/', '/assessments', '/roadmap', '/profile'];
    if (
      savedPath &&
      (validPaths.includes(savedPath) || savedPath.startsWith('/roadmap/')) &&
      savedPath !== location.pathname
    ) {
      navigate(savedPath, { replace: true });
    }
  }, [loading, user, navigate, location.pathname]);

  const navigateTo = (path) => {
    setIsProfileOpen(false);
    setActivePath(path);
    localStorage.setItem('activeNavPath', path);
    navigate(path);
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    localStorage.removeItem('activeNavPath');
    setIsProfileOpen(false);
    setUser(null);
  };

  const getInitials = () => {
    const sourceName = user?.fullName || user?.full_name || user?.email || 'U';
    return sourceName
      .split(' ')
      .map((part) => part.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // Check if user needs to complete profile setup
  if (!user.profileComplete) {
    return <ProfileSetup user={user} onProfileComplete={setUser} />;
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-container">
          <button type="button" className="nav-logo" onClick={() => navigateTo('/')}>
            🎯 AI Career Compass
          </button>
          <ul className="nav-menu">
            <li>
              <button
                type="button"
                className={`nav-link ${activePath === '/' ? 'active' : ''}`}
                onClick={() => navigateTo('/')}
              >
                Dashboard
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`nav-link ${activePath === '/assessments' ? 'active' : ''}`}
                onClick={() => navigateTo('/assessments')}
              >
                Assessments
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`nav-link ${activePath.startsWith('/roadmap') ? 'active' : ''}`}
                onClick={() => navigateTo('/roadmap')}
              >
                Roadmap
              </button>
            </li>
            <li className="profile-menu nav-user">
              <button
                type="button"
                className="profile-trigger"
                onClick={() => setIsProfileOpen((prev) => !prev)}
                aria-expanded={isProfileOpen}
                aria-label="Open profile menu"
              >
                <span className="profile-avatar">{getInitials()}</span>
              </button>

              <div className={`profile-dropdown ${isProfileOpen ? 'open' : ''}`}>
                <button type="button" className="dropdown-item" onClick={() => navigateTo('/profile')}>
                  Edit Profile
                </button>
                <button type="button" className="dropdown-item logout" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </li>
          </ul>
        </div>
      </nav>

      <main className="app-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/recommendations" element={<CareerRecommendations />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/roadmap/:skill" element={<Roadmap />} />
          <Route path="/assessments" element={<SkillAssessment />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="app-footer">
        <p>&copy; 2026 AI Career Compass. All rights reserved.</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;

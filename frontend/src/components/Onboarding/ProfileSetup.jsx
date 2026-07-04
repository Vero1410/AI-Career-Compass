/**
 * Profile Setup Page
 * Modern multi-select profile setup for new users after registration/login
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { userAPI } from '../../services/api';
import { profileManager } from '../../utils/profileManager';
import { SKILLS_LIST, PERSONALITY_TRAITS_LIST } from '../../utils/dropdownOptions';
import '../../styles/Auth.css';

const INTERESTS_LIST = [
  'Web Development',
  'AI & Machine Learning',
  'Data Analytics',
  'Cybersecurity',
  'Cloud Computing',
  'UI/UX',
  'Mobile Apps',
  'DevOps',
  'Startup Building',
  'Open Source'
];

const CheckboxGroup = ({ label, options, selected, onToggle }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const filteredOptions = options.filter((option) =>
    option.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="form-group section">
      <label>{label}</label>
      <div className="checkbox-group">
        <input
          type="text"
          placeholder={`Search ${label.toLowerCase()}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="checkbox-search"
        />

        <div className="checkbox-grid" role="group" aria-label={label}>
          {filteredOptions.map((option) => (
            <label key={option} className="checkbox-item">
              <input
                type="checkbox"
                checked={selected.includes(option)}
                onChange={() => onToggle(option)}
              />
              <span>{option}</span>
            </label>
          ))}
        </div>

        {selected.length > 0 && (
          <div className="selected-tags">
            {selected.map((item) => (
              <span key={item} className="tag">
                {item}
                <button
                  type="button"
                  className="tag-remove"
                  onClick={() => onToggle(item)}
                  aria-label={`Remove ${item}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}
      </div>
      <p className="dropdown-hint">{selected.length} selected</p>
    </div>
  );
};

const ProfileSetup = ({ user, onProfileComplete }) => {
  const [formData, setFormData] = useState({
    full_name: user?.fullName || user?.full_name || '',
    email: user?.email || '',
    skills: [],
    personalityTraits: [],
    interests: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const toggleSelection = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter((item) => item !== value)
        : [...prev[field], value]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.skills.length === 0 || formData.personalityTraits.length === 0 || formData.interests.length === 0) {
      setError('Please select at least one skill, one personality trait, and one interest.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Save profile data to API
      await userAPI.updateProfile({
        full_name: formData.full_name,
        email: formData.email,
        skills: formData.skills.map((skill) => ({ skill_name: skill, proficiency_level: 'beginner' })),
        interests: formData.interests,
        personalityTraits: formData.personalityTraits
      });

      // Save profile to localStorage
      const profileData = {
        name: formData.full_name,
        email: formData.email,
        skills: formData.skills,
        personalityTraits: formData.personalityTraits,
        interests: formData.interests,
        createdAt: new Date().toISOString()
      };
      profileManager.saveProfile(profileData);

      // Update user session
      const updatedUser = {
        ...user,
        fullName: formData.full_name,
        email: formData.email,
        skills: formData.skills,
        personalityTraits: formData.personalityTraits,
        interests: formData.interests,
        profileComplete: true
      };
      localStorage.setItem('user', JSON.stringify(updatedUser));

      if (onProfileComplete) {
        onProfileComplete(updatedUser);
      }

      // Redirect to dashboard
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box profile-setup-box">
        <h1>🎯 Complete Your Profile</h1>
        <p className="auth-subtitle">Tell us about yourself to get personalized recommendations</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form profile-form">
          {/* Basic Info */}
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              name="full_name"
              value={formData.full_name}
              onChange={handleInputChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="your@email.com"
              required
            />
          </div>

          <CheckboxGroup
            label="Skills"
            options={SKILLS_LIST}
            selected={formData.skills}
            onToggle={(value) => toggleSelection('skills', value)}
          />

          <CheckboxGroup
            label="Personality Traits"
            options={PERSONALITY_TRAITS_LIST}
            selected={formData.personalityTraits}
            onToggle={(value) => toggleSelection('personalityTraits', value)}
          />

          <CheckboxGroup
            label="Interests"
            options={INTERESTS_LIST}
            selected={formData.interests}
            onToggle={(value) => toggleSelection('interests', value)}
          />

          <button type="submit" className="btn btn-primary btn-large" disabled={loading}>
            {loading ? 'Saving Profile...' : 'Complete Profile'}
          </button>
        </form>

        <div className="welcome-message">
          <h4>✨ Why This Matters</h4>
          <p>Your profile helps us provide personalized career recommendations, skill development paths, and accurate career guidance tailored to your unique strengths.</p>
        </div>
      </div>
    </div>
  );
};

export default ProfileSetup;
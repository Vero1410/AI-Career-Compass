/**
 * Profile Page
 * Display and edit user profile with skills, personality traits, and interests
 */

import React, { useEffect, useState } from 'react';
import { profileManager } from '../../utils/profileManager';
import { userAPI } from '../../services/api';
import { SKILLS_LIST, PERSONALITY_TRAITS_LIST, INTERESTS_LIST } from '../../utils/dropdownOptions';
import '../../styles/Profile.css';
import '../../styles/Auth.css';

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
      </div>
    </div>
  );
};

const TagDisplay = ({ items, label, className = '' }) => (
  <div className={`tags-section ${className}`}>
    <h3>{label}</h3>
    {items && items.length > 0 ? (
      <div className="tags-grid">
        {items.map((item) => (
          <span key={item} className="tag-badge">
            {item}
          </span>
        ))}
      </div>
    ) : (
      <p className="empty-text">No {label.toLowerCase()} yet.</p>
    )}
  </div>
);

export const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [selectedTraits, setSelectedTraits] = useState([]);
  const [selectedInterests, setSelectedInterests] = useState([]);

  useEffect(() => {
    const loadProfile = () => {
      try {
        setLoading(true);
        const storedProfile = profileManager.loadProfile();
        const userProfile = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;
        
        // Merge stored profile with user session data
        const mergedProfile = {
          ...storedProfile,
          ...userProfile
        };

        setProfile(mergedProfile);
        setSelectedSkills(mergedProfile.skills || []);
        setSelectedTraits(mergedProfile.personalityTraits || []);
        setSelectedInterests(mergedProfile.interests || []);
      } catch (err) {
        console.error('Error loading profile:', err);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const toggleSelection = (field, value) => {
    if (field === 'skills') {
      setSelectedSkills(prev => prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]);
    } else if (field === 'traits') {
      setSelectedTraits(prev => prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]);
    } else if (field === 'interests') {
      setSelectedInterests(prev => prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]);
    }
  };

  const handleSave = async () => {
    try {
      const updatedProfile = {
        ...profile,
        skills: selectedSkills,
        personalityTraits: selectedTraits,
        interests: selectedInterests
      };

      // Update via API
      await userAPI.updateProfile(updatedProfile);

      // Update local storage
      profileManager.saveProfile(updatedProfile);
      localStorage.setItem('user', JSON.stringify(updatedProfile));

      setProfile(updatedProfile);
      setIsEditing(false);
    } catch (err) {
      console.error('Error saving profile:', err);
      alert('Failed to save profile. Please try again.');
    }
  };

  const handleCancel = () => {
    setSelectedSkills(profile.skills || []);
    setSelectedTraits(profile.personalityTraits || []);
    setSelectedInterests(profile.interests || []);
    setIsEditing(false);
  };

  if (loading) {
    return <div className="profile-loading">Loading profile...</div>;
  }

  if (!profile) {
    return (
      <div className="profile-page">
        <div className="profile-card-page">
          <div className="empty-state">
            <h2>No profile data found</h2>
            <p>Please complete your profile setup to see your details here.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-card-page">
        <div className="profile-page-header">
          <h1>👤 Your Profile</h1>
          <p>Your personalized career profile and preferences</p>
          {!isEditing && (
            <button className="btn-primary" onClick={() => setIsEditing(true)}>Edit Profile</button>
          )}
          {isEditing && (
            <div className="edit-buttons">
              <button className="btn-secondary" onClick={handleCancel}>Cancel</button>
              <button className="btn-primary" onClick={handleSave}>Save Changes</button>
            </div>
          )}
        </div>

        {/* Profile Header Info */}
        <div className="profile-header-info">
          <div className="info-item">
            <label>Name</label>
            <p className="info-value">{profile.name || profile.full_name || 'Not set'}</p>
          </div>
          <div className="info-item">
            <label>Email</label>
            <p className="info-value">{profile.email || 'Not set'}</p>
          </div>
          {profile.createdAt && (
            <div className="info-item">
              <label>Profile Created</label>
              <p className="info-value">{new Date(profile.createdAt).toLocaleDateString()}</p>
            </div>
          )}
        </div>

        {/* Skills Section */}
        {isEditing ? (
          <CheckboxGroup
            label="Technical Skills"
            options={SKILLS_LIST}
            selected={selectedSkills}
            onToggle={(value) => toggleSelection('skills', value)}
          />
        ) : (
          <TagDisplay
            items={profile.skills || []}
            label="Technical Skills"
            className="skills-section"
          />
        )}

        {/* Personality Traits Section */}
        {isEditing ? (
          <CheckboxGroup
            label="Personality Traits"
            options={PERSONALITY_TRAITS_LIST}
            selected={selectedTraits}
            onToggle={(value) => toggleSelection('traits', value)}
          />
        ) : (
          <TagDisplay
            items={profile.personalityTraits || []}
            label="Personality Traits"
            className="traits-section"
          />
        )}

        {/* Interests Section */}
        {isEditing ? (
          <CheckboxGroup
            label="Interests"
            options={INTERESTS_LIST}
            selected={selectedInterests}
            onToggle={(value) => toggleSelection('interests', value)}
          />
        ) : (
          <TagDisplay
            items={profile.interests || []}
            label="Interests"
            className="interests-section"
          />
        )}

        {/* Info Box */}
        <div className="profile-info-box">
          <h3>💡 About Your Profile</h3>
          <p>
            Your profile helps AI Career Compass provide personalized recommendations for career paths, skill development
            roadmaps, and learning resources. Keep your profile updated to get the most accurate guidance.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Profile;

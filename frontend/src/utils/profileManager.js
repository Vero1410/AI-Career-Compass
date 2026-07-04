/**
 * Profile Manager Utility
 * Handles profile data storage and retrieval from localStorage
 */

const PROFILE_KEY = 'userProfile';

export const profileManager = {
  /**
   * Save user profile to localStorage
   */
  saveProfile: (profileData) => {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(profileData));
      return true;
    } catch (err) {
      console.error('Error saving profile:', err);
      return false;
    }
  },

  /**
   * Load user profile from localStorage
   */
  loadProfile: () => {
    try {
      const data = localStorage.getItem(PROFILE_KEY);
      return data ? JSON.parse(data) : null;
    } catch (err) {
      console.error('Error loading profile:', err);
      return null;
    }
  },

  /**
   * Update specific profile fields
   */
  updateProfile: (updates) => {
    try {
      const current = profileManager.loadProfile() || {};
      const updated = { ...current, ...updates };
      return profileManager.saveProfile(updated);
    } catch (err) {
      console.error('Error updating profile:', err);
      return false;
    }
  },

  /**
   * Clear profile data
   */
  clearProfile: () => {
    try {
      localStorage.removeItem(PROFILE_KEY);
      return true;
    } catch (err) {
      console.error('Error clearing profile:', err);
      return false;
    }
  }
};

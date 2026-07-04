/**
 * User Data Persistence
 * File-based storage for demo mode
 */

const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PROFILES_FILE = path.join(DATA_DIR, 'profiles.json');

/**
 * Ensure data directory exists
 */
const ensureDataDir = async () => {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
};

/**
 * Load users from file
 */
const loadUsers = async () => {
  try {
    await ensureDataDir();
    const data = await fs.readFile(USERS_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return {};
  }
};

/**
 * Save users to file
 */
const saveUsers = async (users) => {
  try {
    await ensureDataDir();
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Failed to save users:', error);
  }
};

/**
 * Load profiles from file
 */
const loadProfiles = async () => {
  try {
    await ensureDataDir();
    const data = await fs.readFile(PROFILES_FILE, 'utf8');
    return JSON.parse(data);
  } catch {
    return {};
  }
};

/**
 * Save profiles to file
 */
const saveProfiles = async (profiles) => {
  try {
    await ensureDataDir();
    await fs.writeFile(PROFILES_FILE, JSON.stringify(profiles, null, 2));
  } catch (error) {
    console.error('Failed to save profiles:', error);
  }
};

/**
 * Get user by email
 */
const getUserByEmail = async (email) => {
  const users = await loadUsers();
  return users[email] || null;
};

/**
 * Create or update user
 */
const saveUser = async (user) => {
  const users = await loadUsers();
  users[user.email] = {
    ...user,
    updated_at: new Date().toISOString()
  };
  await saveUsers(users);
  return users[user.email];
};

/**
 * Get user profile
 */
const getUserProfile = async (userId) => {
  const profiles = await loadProfiles();
  return profiles[userId] || null;
};

/**
 * Save user profile
 */
const saveUserProfile = async (userId, profile) => {
  const profiles = await loadProfiles();
  profiles[userId] = {
    ...profile,
    id: userId,
    updated_at: new Date().toISOString()
  };
  await saveProfiles(profiles);
  return profiles[userId];
};

/**
 * Update user skills
 */
const updateUserSkills = async (userId, skills) => {
  const profile = await getUserProfile(userId) || { skills: [] };
  profile.skills = skills;
  profile.updated_at = new Date().toISOString();
  return await saveUserProfile(userId, profile);
};

/**
 * Update user interests
 */
const updateUserInterests = async (userId, interests) => {
  const profile = await getUserProfile(userId) || { interests: [] };
  profile.interests = interests;
  profile.updated_at = new Date().toISOString();
  return await saveUserProfile(userId, profile);
};

module.exports = {
  getUserByEmail,
  saveUser,
  getUserProfile,
  saveUserProfile,
  updateUserSkills,
  updateUserInterests,
  loadUsers,
  loadProfiles,
  saveUsers,
  saveProfiles
};

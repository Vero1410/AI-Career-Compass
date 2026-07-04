/**
 * Admin/User Management Routes
 * Retrieve and manage user accounts
 */

const express = require('express');
const userPersistence = require('../utils/userPersistence');

const router = express.Router();

/**
 * Get all users
 * GET /api/admin/users
 */
router.get('/users', async (req, res) => {
  try {
    const users = await userPersistence.loadUsers();
    const userList = Object.values(users).map(user => ({
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      created_at: user.created_at,
      updated_at: user.updated_at
    }));
    
    res.json({
      message: 'All users retrieved successfully',
      total: userList.length,
      users: userList
    });
  } catch (error) {
    console.error('Failed to retrieve users:', error);
    res.status(500).json({ error: 'Failed to retrieve users' });
  }
});

/**
 * Get all profiles
 * GET /api/admin/profiles
 */
router.get('/profiles', async (req, res) => {
  try {
    const profiles = await userPersistence.loadProfiles();
    const profileList = Object.values(profiles);
    
    res.json({
      message: 'All profiles retrieved successfully',
      total: profileList.length,
      profiles: profileList
    });
  } catch (error) {
    console.error('Failed to retrieve profiles:', error);
    res.status(500).json({ error: 'Failed to retrieve profiles' });
  }
});

/**
 * Get profile by user ID
 * GET /api/admin/profiles/:userId
 */
router.get('/profiles/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const profile = await userPersistence.getUserProfile(userId);
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    console.error('Failed to retrieve profile:', error);
    res.status(500).json({ error: 'Failed to retrieve profile' });
  }
});

/**
 * Delete user account
 * DELETE /api/admin/users/:userId
 */
router.delete('/users/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const users = await userPersistence.loadUsers();
    const profiles = await userPersistence.loadProfiles();
    
    // Find and remove user
    let deletedUser = null;
    for (const email in users) {
      if (users[email].id == userId) {
        deletedUser = users[email];
        delete users[email];
        break;
      }
    }
    
    // Remove profile
    if (profiles[userId]) {
      delete profiles[userId];
    }
    
    if (!deletedUser) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    await userPersistence.saveUsers(users);
    await userPersistence.saveProfiles(profiles);
    
    res.json({
      message: 'User deleted successfully',
      user: {
        id: deletedUser.id,
        email: deletedUser.email,
        full_name: deletedUser.full_name
      }
    });
  } catch (error) {
    console.error('Failed to delete user:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

/**
 * Get user statistics
 * GET /api/admin/stats
 */
router.get('/stats', async (req, res) => {
  try {
    const users = await userPersistence.loadUsers();
    const profiles = await userPersistence.loadProfiles();
    
    const stats = {
      total_users: Object.keys(users).length,
      total_profiles: Object.keys(profiles).length,
      users_with_profiles: 0,
      users_with_skills: 0,
      users_with_interests: 0
    };
    
    // Count advanced stats
    Object.values(profiles).forEach(profile => {
      if (profile && profile.id) stats.users_with_profiles++;
      if (profile?.skills && profile.skills.length > 0) stats.users_with_skills++;
      if (profile?.interests && profile.interests.length > 0) stats.users_with_interests++;
    });
    
    res.json(stats);
  } catch (error) {
    console.error('Failed to retrieve stats:', error);
    res.status(500).json({ error: 'Failed to retrieve stats' });
  }
});

module.exports = router;
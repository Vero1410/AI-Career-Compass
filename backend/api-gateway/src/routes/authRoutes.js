/**
 * Authentication Routes
 * User registration and login
 */

const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { query } = require('../config/database');
const { getUserByEmail, saveUser, saveUserProfile } = require('../utils/userPersistence');
require('dotenv').config();

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

const DEMO_USERS = {
  'demo@example.com': 'Demo User',
  'john@example.com': 'John Doe',
  'john.developer@example.com': 'John Developer',
  'sarah.designer@example.com': 'Sarah Designer',
  'mike.manager@example.com': 'Mike Manager'
};

const formatDisplayNameFromEmail = (email) => {
  return email
    .split('@')[0]
    .split(/[._-]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

const getSafeFallbackUserId = () => {
  // Use epoch seconds to stay within PostgreSQL INTEGER range.
  return Math.floor(Date.now() / 1000);
};

const createToken = (user) => {
  return jwt.sign(
    {
      userId: user.id,
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      role: 'user'
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const formatUserResponse = (user) => {
  return {
    id: user.id,
    email: user.email,
    full_name: user.full_name,
    fullName: user.full_name
  };
};

/**
 * Register new user
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
  try {
    const rawEmail = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const fullName = String(req.body.fullName || '').trim();

    // Basic validation
    if (!rawEmail || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(rawEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    // Password strength check (basic)
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    const userFullName = fullName || formatDisplayNameFromEmail(rawEmail);
    const passwordHash = await bcrypt.hash(password, 10);

    try {
      const existingUser = await query('SELECT id FROM users WHERE email = $1', [rawEmail]);
      if (existingUser.rows.length > 0) {
        return res.status(409).json({ error: 'An account with this email already exists' });
      }

      const result = await query(
        'INSERT INTO users (email, password, full_name, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, email, full_name',
        [rawEmail, passwordHash, userFullName]
      );

      const user = result.rows[0];

      await saveUser({
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        password_hash: passwordHash,
        auth_provider: 'local',
        created_at: new Date().toISOString()
      });

      await saveUserProfile(user.id, {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        headline: '',
        location: '',
        career_field: '',
        social_links: { linkedin: '', github: '' },
        skills: [],
        interests: [],
        created_at: new Date().toISOString()
      });

      const token = createToken(user);

      return res.status(201).json({
        message: 'Account created successfully!',
        token,
        user: formatUserResponse(user),
      });
    } catch (dbError) {
      console.warn('Database unavailable, using file persistence:', dbError.message);

      const existingFileUser = await getUserByEmail(rawEmail);
      if (existingFileUser) {
        return res.status(409).json({ error: 'An account with this email already exists' });
      }

      const userId = getSafeFallbackUserId();
      const user = {
        id: userId,
        email: rawEmail,
        full_name: userFullName
      };

      await saveUser({
        ...user,
        password_hash: passwordHash,
        auth_provider: 'local',
        created_at: new Date().toISOString()
      });

      await saveUserProfile(user.id, {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        headline: '',
        location: '',
        career_field: '',
        social_links: { linkedin: '', github: '' },
        skills: [],
        interests: [],
        created_at: new Date().toISOString()
      });

      const token = createToken(user);

      res.status(201).json({
        message: 'Account created successfully!',
        token,
        user: formatUserResponse(user),
      });
    }
  } catch (error) {
    console.warn('Register error:', error.message);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

/**
 * Login user
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address' });
    }

    try {
      const result = await query('SELECT id, email, password, full_name FROM users WHERE email = $1', [email]);

      if (result.rows.length > 0) {
        const user = result.rows[0];

        const passwordMatches = user.password
          ? (await bcrypt.compare(password, user.password).catch(() => false)) || user.password === password
          : false;

        if (!passwordMatches) {
          return res.status(401).json({ error: 'Invalid credentials' });
        }

        await saveUser({
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          last_login: new Date().toISOString()
        });

        await saveUserProfile(user.id, {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          headline: '',
          location: '',
          career_field: '',
          social_links: { linkedin: '', github: '' },
          skills: [],
          interests: [],
          last_login: new Date().toISOString()
        });

        const token = createToken(user);

        return res.json({
          message: 'Login successful',
          token,
          user: formatUserResponse(user),
        });
      }
    } catch (dbError) {
      console.warn('Database unavailable, trying file persistence:', dbError.message);
    }

    let fileUser = await getUserByEmail(email);
    if (!fileUser) {
      // In development, bootstrap common demo users on first login.
      if (process.env.NODE_ENV !== 'production' && DEMO_USERS[email] && password === 'password123') {
        const demoUser = {
          id: getSafeFallbackUserId(),
          email,
          full_name: DEMO_USERS[email]
        };

        const demoPasswordHash = await bcrypt.hash(password, 10);
        fileUser = await saveUser({
          ...demoUser,
          password_hash: demoPasswordHash,
          auth_provider: 'local',
          created_at: new Date().toISOString(),
          last_login: new Date().toISOString()
        });

        await saveUserProfile(demoUser.id, {
          id: demoUser.id,
          email: demoUser.email,
          full_name: demoUser.full_name,
          headline: '',
          location: '',
          career_field: '',
          social_links: { linkedin: '', github: '' },
          skills: [],
          interests: [],
          created_at: new Date().toISOString(),
          last_login: new Date().toISOString()
        });
      } else {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
    }

    const filePasswordHash = fileUser.password_hash || '';
    const filePasswordMatches = filePasswordHash
      ? await bcrypt.compare(password, filePasswordHash).catch(() => false)
      : false;

    if (!filePasswordMatches) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    let user = {
      id: fileUser.id,
      email: fileUser.email,
      full_name: fileUser.full_name || formatDisplayNameFromEmail(fileUser.email)
    };

    // If DB is available but this account only exists in file storage, promote it to DB.
    try {
      const dbUser = await query('SELECT id, email, full_name FROM users WHERE email = $1', [email]);
      if (dbUser.rows.length > 0) {
        user = dbUser.rows[0];
      } else {
        const promoted = await query(
          'INSERT INTO users (email, password, full_name, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id, email, full_name',
          [
            email,
            filePasswordHash || (await bcrypt.hash(password, 10)),
            user.full_name
          ]
        );
        user = promoted.rows[0];
      }
    } catch (promoteErr) {
      console.warn('User promotion to database skipped:', promoteErr.message);
    }

    await saveUser({
      ...fileUser,
      last_login: new Date().toISOString()
    });

    const token = createToken(user);
    return res.json({
      message: 'Login successful',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    console.warn('Login error:', error.message);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

module.exports = router;

/**
 * User Profile Routes
 * GET: retrieve profile
 * PUT: update profile
 * POST: add skills
 */

const express = require('express');
const { query } = require('../config/database');
const { getUserProfile, saveUserProfile, updateUserSkills, updateUserInterests } = require('../utils/userPersistence');

const router = express.Router();

const buildOnboardingStatus = (profile) => {
  const skills = Array.isArray(profile?.skills) ? profile.skills : [];
  const interests = Array.isArray(profile?.interests) ? profile.interests : [];
  const careerFieldRaw = profile?.career_field || profile?.careerField;
  const careerField = typeof careerFieldRaw === 'string' ? careerFieldRaw.trim() : '';
  const isComplete = Boolean(careerField && skills.length > 0 && interests.length > 0);

  return {
    isComplete,
    missingFields: [
      ...(skills.length === 0 ? ['skills'] : []),
      ...(interests.length === 0 ? ['interests'] : []),
      ...(!careerField ? ['career_field'] : [])
    ]
  };
};

const getSafeIntegerId = (value) => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 2147483647) {
    return null;
  }
  return parsed;
};

const resolveAuthenticatedUserId = async (req) => {
  const tokenUserId = getSafeIntegerId(req.user && req.user.userId);
  const tokenEmail = normalizeString(req.user && req.user.email).toLowerCase();
  const tokenFullName = normalizeString(req.user && req.user.fullName);

  try {
    if (tokenUserId) {
      const byId = await query('SELECT id FROM users WHERE id = $1', [tokenUserId]);
      if (byId.rows.length > 0) {
        return tokenUserId;
      }
    }

    if (tokenEmail) {
      const byEmail = await query('SELECT id FROM users WHERE email = $1', [tokenEmail]);
      if (byEmail.rows.length > 0) {
        return byEmail.rows[0].id;
      }

      const created = await query(
        'INSERT INTO users (email, password, full_name, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id',
        [tokenEmail, '__external_auth__', tokenFullName || tokenEmail.split('@')[0]]
      );
      return created.rows[0].id;
    }
  } catch (err) {
    console.warn('Unable to resolve user in database:', err.message);
  }

  if (tokenUserId) {
    return tokenUserId;
  }

  return null;
};

const normalizeString = (value) => {
  return typeof value === 'string' ? value.trim() : '';
};

const normalizeArray = (value) => {
  return Array.isArray(value) ? value : [];
};

const mapProfilePayload = (payload) => {
  return {
    full_name: normalizeString(payload.fullName || payload.full_name),
    phone: normalizeString(payload.phone),
    bio: normalizeString(payload.bio),
    personality_traits: normalizeArray(payload.personalityTraits || payload.personality_traits),
    interests: normalizeArray(payload.interests),
    career_field: normalizeString(payload.careerField || payload.career_field),
    headline: normalizeString(payload.headline),
    location: normalizeString(payload.location),
    social_links: payload.social_links && typeof payload.social_links === 'object'
      ? payload.social_links
      : { linkedin: normalizeString(payload.linkedin), github: normalizeString(payload.github) }
  };
};

const formatProfileResponse = (profile) => {
  const onboarding = buildOnboardingStatus(profile);
  return {
    ...profile,
    fullName: profile.full_name || '',
    personalityTraits: profile.personality_traits || [],
    careerField: profile.career_field || '',
    onboardingCompleted: Boolean(profile.onboarding_completed || onboarding.isComplete),
    onboardingStatus: onboarding
  };
};

const handleGetProfile = async (req, res) => {
  try {
    const userId = await resolveAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    try {
      const userResult = await query(
        `SELECT id, email, full_name, phone, bio, career_field, headline, location, social_links, personality_traits, interests,
          onboarding_completed, onboarding_completed_at,
                created_at, updated_at
         FROM users
         WHERE id = $1`,
        [userId]
      );

      if (userResult.rows.length === 0) {
        return res.status(404).json({ error: 'User profile not found' });
      }

      const user = userResult.rows[0];
      const skillsResult = await query(
        `SELECT skill_id, skill_name, proficiency_level
         FROM user_skills
         WHERE user_id = $1
         ORDER BY skill_name`,
        [userId]
      );

      const storedProfile = (await getUserProfile(userId)) || {};
      const responseProfile = {
        ...storedProfile,
        ...user,
        skills: skillsResult.rows,
        social_links: user.social_links || storedProfile.social_links || { linkedin: '', github: '' },
        headline: user.headline || storedProfile.headline || '',
        location: user.location || storedProfile.location || '',
        career_field: user.career_field || storedProfile.career_field || ''
      };

      return res.json(formatProfileResponse(responseProfile));
    } catch (dbError) {
      const storedProfile = await getUserProfile(userId);
      if (!storedProfile) {
        return res.status(500).json({ error: 'Failed to load user profile' });
      }
      return res.json(formatProfileResponse(storedProfile));
    }
  } catch (error) {
    console.warn('Profile fetch error:', error.message);
    return res.status(500).json({ error: 'Failed to load user profile' });
  }
};

/**
 * Get user profile
 * GET /api/user/profile
 */
router.get('/profile', handleGetProfile);

router.get('/me', handleGetProfile);

/**
 * Get onboarding status
 * GET /api/user/onboarding-status
 */
router.get('/onboarding-status', async (req, res) => {
  try {
    const userId = await resolveAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    let profile = null;

    try {
      const userResult = await query(
        `SELECT id, email, full_name, career_field, interests, onboarding_completed
         FROM users
         WHERE id = $1`,
        [userId]
      );

      if (userResult.rows.length > 0) {
        const skillsResult = await query(
          `SELECT skill_name, proficiency_level
           FROM user_skills
           WHERE user_id = $1`,
          [userId]
        );

        profile = {
          ...userResult.rows[0],
          skills: skillsResult.rows
        };
      }
    } catch (dbError) {
      console.warn('Onboarding status DB lookup failed, using file fallback:', dbError.message);
    }

    if (!profile) {
      profile = (await getUserProfile(userId)) || {};
    }

    const onboardingStatus = buildOnboardingStatus(profile);

    return res.json({
      userId,
      onboardingCompleted: Boolean(profile.onboarding_completed || onboardingStatus.isComplete),
      onboardingStatus
    });
  } catch (error) {
    console.warn('Onboarding status error:', error.message);
    return res.status(500).json({ error: 'Failed to resolve onboarding status' });
  }
});

/**
 * Complete onboarding profile
 * POST /api/user/onboarding
 */
router.post('/onboarding', async (req, res) => {
  try {
    const userId = await resolveAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const skills = Array.isArray(req.body.skills) ? req.body.skills : [];
    const interests = Array.isArray(req.body.interests) ? req.body.interests : [];
    const careerField = normalizeString(req.body.careerField || req.body.career_field);

    if (!careerField || skills.length === 0 || interests.length === 0) {
      return res.status(400).json({
        error: 'Skills, interests, and career preference are required for onboarding'
      });
    }

    try {
      await query('BEGIN');

      await query(
        `UPDATE users
         SET career_field = $1,
             interests = $2,
             onboarding_completed = TRUE,
             onboarding_completed_at = NOW(),
             updated_at = NOW()
         WHERE id = $3`,
        [careerField, interests, userId]
      );

      await query('DELETE FROM user_skills WHERE user_id = $1', [userId]);

      for (const skill of skills) {
        const skillName = normalizeString(skill.skill_name || skill.skillName || skill.name);
        const proficiencyLevel = normalizeString(skill.proficiency_level || skill.proficiencyLevel || skill.level || 'beginner').toLowerCase();
        if (!skillName) {
          continue;
        }

        let skillResult = await query('SELECT id FROM skills WHERE name = $1', [skillName]);
        let skillId;

        if (skillResult.rows.length === 0) {
          const created = await query(
            'INSERT INTO skills (name, category) VALUES ($1, $2) RETURNING id',
            [skillName, 'General']
          );
          skillId = created.rows[0].id;
        } else {
          skillId = skillResult.rows[0].id;
        }

        await query(
          `INSERT INTO user_skills (user_id, skill_id, skill_name, proficiency_level)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (user_id, skill_id)
           DO UPDATE SET skill_name = EXCLUDED.skill_name,
                         proficiency_level = EXCLUDED.proficiency_level,
                         updated_at = NOW()`,
          [userId, skillId, skillName, proficiencyLevel || 'beginner']
        );
      }

      await query('COMMIT');

      await saveUserProfile(userId, {
        ...(await getUserProfile(userId)),
        id: userId,
        career_field: careerField,
        interests,
        skills,
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      return res.json({
        message: 'Onboarding completed successfully',
        onboardingCompleted: true
      });
    } catch (dbError) {
      try {
        await query('ROLLBACK');
      } catch (_) {
        // ignore rollback errors for failed DB sessions
      }

      console.warn('Onboarding DB save failed, using file fallback:', dbError.message);

      await saveUserProfile(userId, {
        ...(await getUserProfile(userId)),
        id: userId,
        career_field: careerField,
        interests,
        skills,
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });

      return res.json({
        message: 'Onboarding completed successfully',
        onboardingCompleted: true
      });
    }
  } catch (error) {
    console.warn('Onboarding update error:', error.message);
    return res.status(500).json({ error: 'Failed to complete onboarding' });
  }
});

/**
 * Update user profile
 * PUT /api/user/profile
 */
router.put('/profile', async (req, res) => {
  try {
    const userId = await resolveAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const mapped = mapProfilePayload(req.body);

    try {
      const result = await query(
        `UPDATE users SET full_name = COALESCE($1, full_name), 
                          phone = COALESCE($2, phone),
                          bio = COALESCE($3, bio),
                          personality_traits = COALESCE($4, personality_traits),
                          interests = COALESCE($5, interests),
                          career_field = COALESCE($6, career_field),
                          headline = COALESCE($7, headline),
                          location = COALESCE($8, location),
                          social_links = COALESCE($9, social_links),
                          updated_at = NOW()
         WHERE id = $10
         RETURNING id, email, full_name, phone, bio, career_field, headline, location, social_links, personality_traits, interests, updated_at`,
        [
          mapped.full_name || null,
          mapped.phone || null,
          mapped.bio || null,
          mapped.personality_traits.length ? mapped.personality_traits : null,
          mapped.interests.length ? mapped.interests : null,
          mapped.career_field || null,
          mapped.headline || null,
          mapped.location || null,
          Object.keys(mapped.social_links || {}).length ? mapped.social_links : null,
          userId
        ]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User profile not found' });
      }

      const updatedUser = result.rows[0];

      await saveUserProfile(userId, {
        ...(await getUserProfile(userId)),
        ...updatedUser,
        headline: mapped.headline,
        location: mapped.location,
        career_field: mapped.career_field,
        social_links: mapped.social_links
      });

      res.json({
        message: 'Profile updated successfully',
        user: formatProfileResponse({
          ...updatedUser,
          headline: mapped.headline,
          location: mapped.location,
          career_field: mapped.career_field,
          social_links: mapped.social_links
        }),
      });
    } catch (dbError) {
      console.warn('Database error, saving profile in file persistence:', dbError.message);

      const existingProfile = (await getUserProfile(userId)) || {};
      const updatedProfile = {
        ...existingProfile,
        id: userId,
        full_name: mapped.full_name || existingProfile.full_name || req.user.fullName || '',
        phone: mapped.phone,
        bio: mapped.bio,
        personality_traits: mapped.personality_traits,
        interests: mapped.interests,
        career_field: mapped.career_field,
        headline: mapped.headline,
        location: mapped.location,
        social_links: mapped.social_links,
        updated_at: new Date().toISOString()
      };

      await saveUserProfile(userId, updatedProfile);

      res.json({
        message: 'Profile updated successfully',
        user: formatProfileResponse(updatedProfile)
      });
    }
  } catch (error) {
    console.warn('Profile update error:', error.message);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

/**
 * Add skill to user profile
 * POST /api/user/skills
 */
router.post('/skills', async (req, res) => {
  try {
    const userId = await resolveAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const skillName = normalizeString(req.body.skillName || req.body.skill_name);
    const proficiencyLevel = normalizeString(req.body.proficiencyLevel || req.body.proficiency_level).toLowerCase();

    if (!skillName || !proficiencyLevel) {
      return res.status(400).json({ error: 'Skill name and proficiency level required' });
    }

    // Check if skill exists
    let skillResult = await query('SELECT id FROM skills WHERE name = $1', [skillName]);
    let skillId;

    if (skillResult.rows.length === 0) {
      // Create new skill
      const newSkill = await query(
        'INSERT INTO skills (name, category) VALUES ($1, $2) RETURNING id',
        [skillName, 'General']
      );
      skillId = newSkill.rows[0].id;
    } else {
      skillId = skillResult.rows[0].id;
    }

    // Add skill to user
    const result = await query(
      `INSERT INTO user_skills (user_id, skill_id, skill_name, proficiency_level)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, skill_id)
       DO UPDATE SET skill_name = EXCLUDED.skill_name,
                     proficiency_level = EXCLUDED.proficiency_level,
                     updated_at = NOW()
       RETURNING *`,
      [userId, skillId, skillName, proficiencyLevel]
    );

    res.status(201).json({
      message: 'Skill added successfully',
      skill: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * Update user skills
 * PUT /api/user/skills
 */
router.put('/skills', async (req, res) => {
  try {
    const userId = await resolveAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { skills } = req.body;

    if (!Array.isArray(skills)) {
      return res.status(400).json({ error: 'Skills must be an array' });
    }

    try {
      await query('DELETE FROM user_skills WHERE user_id = $1', [userId]);

      if (skills.length > 0) {
        for (const skill of skills) {
          const skillName = normalizeString(skill.skill_name || skill.skillName);
          const proficiencyLevel = normalizeString(skill.proficiency_level || skill.proficiencyLevel).toLowerCase();
          if (!skillName || !proficiencyLevel) {
            continue;
          }

          let skillResult = await query('SELECT id FROM skills WHERE name = $1', [skillName]);
          let skillId;

          if (skillResult.rows.length === 0) {
            const newSkill = await query(
              'INSERT INTO skills (name, category) VALUES ($1, $2) RETURNING id',
              [skillName, 'General']
            );
            skillId = newSkill.rows[0].id;
          } else {
            skillId = skillResult.rows[0].id;
          }

          await query(
            `INSERT INTO user_skills (user_id, skill_id, skill_name, proficiency_level)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (user_id, skill_id)
             DO UPDATE SET skill_name = EXCLUDED.skill_name,
                           proficiency_level = EXCLUDED.proficiency_level,
                           updated_at = NOW()`,
            [userId, skillId, skillName, proficiencyLevel]
          );
        }
      }

      await updateUserSkills(userId, skills);

      res.json({
        message: 'Skills updated successfully',
        skills: skills
      });
    } catch (dbError) {
      console.warn('Database error, saving to file persistence:', dbError.message);
      
      await updateUserSkills(userId, skills);
      
      res.json({
        message: 'Skills updated successfully (file persistence)',
        skills: skills
      });
    }
  } catch (error) {
    console.warn('Skills update error:', error.message);
    res.status(500).json({ error: 'Failed to update skills' });
  }
});

/**
 * Update user interests
 * PUT /api/user/interests
 */
router.put('/interests', async (req, res) => {
  try {
    const userId = await resolveAuthenticatedUserId(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const { interests } = req.body;

    if (!Array.isArray(interests)) {
      return res.status(400).json({ error: 'Interests must be an array' });
    }

    try {
      await query(
        'UPDATE users SET interests = $1, updated_at = NOW() WHERE id = $2',
        [interests, userId]
      );

      await updateUserInterests(userId, interests);

      res.json({
        message: 'Interests updated successfully',
        interests: interests
      });
    } catch (dbError) {
      console.warn('Database error, saving to file persistence:', dbError.message);
      
      await updateUserInterests(userId, interests);
      
      res.json({
        message: 'Interests updated successfully (file persistence)',
        interests: interests
      });
    }
  } catch (error) {
    console.warn('Interests update error:', error.message);
    res.status(500).json({ error: 'Failed to update interests' });
  }
});

module.exports = router;

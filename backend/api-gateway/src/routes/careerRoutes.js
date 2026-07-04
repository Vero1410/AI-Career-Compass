/**
 * Career Routes
 * Recommendations, skill gaps, and roadmap generation via ML service.
 */

const express = require('express');
const { callMLService } = require('../utils/apiClient');
const { query } = require('../config/database');

const router = express.Router();

const CAREER_FIELDS = [
  'Software Engineer',
  'Data Scientist',
  'DevOps Engineer',
  'Product Manager',
  'UX/UI Designer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Machine Learning Engineer',
  'Cybersecurity Analyst',
  'Cloud Architect',
  'Mobile App Developer'
];

const REQUIRED_SKILLS_BY_CAREER = {
  'Software Engineer': ['Python', 'JavaScript', 'Git', 'SQL'],
  'Data Scientist': ['Python', 'SQL', 'Statistics', 'Machine Learning'],
  'DevOps Engineer': ['Docker', 'Kubernetes', 'Linux', 'AWS'],
  'Product Manager': ['Communication', 'Analytics', 'Leadership'],
  'UX/UI Designer': ['Design', 'Figma', 'User Research'],
  'Frontend Developer': ['JavaScript', 'React', 'CSS', 'TypeScript'],
  'Backend Developer': ['Python', 'Node.js', 'SQL', 'APIs'],
  'Full Stack Developer': ['JavaScript', 'React', 'Node.js', 'SQL'],
  'Machine Learning Engineer': ['Python', 'TensorFlow', 'PyTorch', 'Mathematics'],
  'Cybersecurity Analyst': ['Network Security', 'Linux', 'Python'],
  'Cloud Architect': ['AWS', 'Kubernetes', 'Terraform'],
  'Mobile App Developer': ['React Native', 'Flutter', 'Kotlin']
};

const getUserIdFromRequest = (req) => Number(req.user?.userId || req.user?.id || 0);

const formatOnboardingError = () => ({
  error: 'Onboarding incomplete. Please complete onboarding with skills, interests, and career preference first.',
  code: 'ONBOARDING_REQUIRED'
});

const resolveUserProfileForCareerFlow = async (userId) => {
  const userResult = await query(
    `SELECT id, interests, career_field, onboarding_completed
     FROM users
     WHERE id = $1`,
    [userId]
  );

  if (userResult.rows.length === 0) {
    return null;
  }

  const skillsResult = await query(
    `SELECT skill_name, proficiency_level
     FROM user_skills
     WHERE user_id = $1
     ORDER BY skill_name`,
    [userId]
  );

  return {
    ...userResult.rows[0],
    skills: skillsResult.rows
  };
};

const validateProfileForCareerFlow = (profile) => {
  const skills = Array.isArray(profile?.skills) ? profile.skills : [];
  const interests = Array.isArray(profile?.interests) ? profile.interests : [];
  const careerField = typeof profile?.career_field === 'string' ? profile.career_field.trim() : '';

  if (!careerField || skills.length === 0 || interests.length === 0) {
    return false;
  }

  return true;
};

/**
 * Get career recommendations from ML service
 * POST /api/career/recommend
 */
router.post('/recommend', async (req, res) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const profile = await resolveUserProfileForCareerFlow(userId);
    if (!profile || !validateProfileForCareerFlow(profile)) {
      return res.status(422).json(formatOnboardingError());
    }

    const userSkills = profile.skills.map((skill) => ({
      skill_name: skill.skill_name,
      proficiency_level: skill.proficiency_level || 'beginner'
    }));

    const prediction = await callMLService('/api/predict', 'POST', {
      user_id: userId,
      user_skills: userSkills,
      interests: profile.interests || []
    });

    for (const rec of prediction.careers || []) {
      await query(
        `INSERT INTO user_career_matches (user_id, career_name, match_score, explanation, created_at)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (user_id, career_name)
         DO UPDATE SET match_score = EXCLUDED.match_score,
                       explanation = EXCLUDED.explanation,
                       updated_at = NOW()`,
        [userId, rec.career, rec.match_percentage / 100, rec.explanation || '']
      );
    }

    return res.json({ careers: prediction.careers || [] });
  } catch (error) {
    console.warn('Career recommendation error:', error.message);
    return res.status(500).json({ error: 'Failed to generate recommendations' });
  }
});

/**
 * Skill gap analysis
 * POST /api/career/skill-gap
 */
router.post('/skill-gap', async (req, res) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const careerName = String(req.body.careerName || '').trim();
    if (!careerName) {
      return res.status(400).json({ error: 'careerName is required' });
    }

    const profile = await resolveUserProfileForCareerFlow(userId);
    if (!profile || !validateProfileForCareerFlow(profile)) {
      return res.status(422).json(formatOnboardingError());
    }

    const userSkills = profile.skills.map((skill) => skill.skill_name).filter(Boolean);

    const skillGap = await callMLService('/api/skill-gap', 'POST', {
      user_skills: userSkills,
      selected_career: careerName
    });

    return res.json(skillGap);
  } catch (error) {
    console.warn('Skill gap error:', error.message);
    return res.status(500).json({ error: 'Failed to analyze skill gap' });
  }
});

/**
 * Generate roadmap based on career + missing skills
 * POST /api/career/roadmap
 */
router.post('/roadmap', async (req, res) => {
  try {
    const userId = getUserIdFromRequest(req);
    if (!userId) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const careerName = String(req.body.careerName || req.body.career || '').trim();
    const skillGaps = Array.isArray(req.body.skillGaps) ? req.body.skillGaps : [];

    if (!careerName) {
      return res.status(400).json({ error: 'careerName is required' });
    }

    const profile = await resolveUserProfileForCareerFlow(userId);
    if (!profile || !validateProfileForCareerFlow(profile)) {
      return res.status(422).json(formatOnboardingError());
    }

    const roadmap = await callMLService('/api/roadmap', 'POST', {
      selected_career: careerName,
      skill_gaps: skillGaps
    });

    return res.json(roadmap);
  } catch (error) {
    console.warn('Roadmap error:', error.message);
    return res.status(500).json({ error: 'Failed to generate roadmap' });
  }
});

/**
 * Career field list
 * GET /api/career/fields
 */
router.get('/fields', async (_req, res) => {
  return res.json({ fields: CAREER_FIELDS });
});

/**
 * Required skills by career field
 * POST /api/career/required-skills
 */
router.post('/required-skills', async (req, res) => {
  const careerField = String(req.body.careerField || '').trim();
  if (!careerField) {
    return res.status(400).json({ error: 'careerField is required' });
  }

  const skills = (REQUIRED_SKILLS_BY_CAREER[careerField] || []).map((name) => ({
    name,
    level: 'intermediate'
  }));

  return res.json({ skills });
});

module.exports = router;

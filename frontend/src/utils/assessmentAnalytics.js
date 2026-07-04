/**
 * Assessment Analytics Utility
 * Analyzes assessment results and generates dynamic dashboard metrics
 */

const SKILL_TO_CAREER = {
  javascript: 'Full Stack Developer',
  react: 'Frontend Developer',
  python: 'Data Scientist',
  datascience: 'Data Scientist',
  typescript: 'Full Stack Developer',
  nodejs: 'Backend Developer',
  sql: 'Database Engineer'
};

const SKILL_CATEGORY_MAP = {
  javascript: 'JavaScript',
  react: 'React',
  python: 'Python',
  datascience: 'Data Science',
  typescript: 'TypeScript',
  nodejs: 'Node.js',
  sql: 'SQL'
};

/**
 * Get all assessment results from localStorage
 */
export const getAssessmentResults = () => {
  try {
    const raw = localStorage.getItem('assessment_results');
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    console.error('Error parsing assessment results:', err);
    return {};
  }
};

/**
 * Determine user level based on highest assessment score
 */
export const determineLevelFromScores = (assessmentResults) => {
  if (!assessmentResults || Object.keys(assessmentResults).length === 0) {
    return 'Beginner';
  }

  const scores = Object.values(assessmentResults).map(result => result.score || 0);
  const maxScore = Math.max(...scores);

  if (maxScore >= 85) return 'Expert';
  if (maxScore >= 70) return 'Intermediate';
  if (maxScore >= 50) return 'Beginner';
  return 'Beginner';
};

/**
 * Generate skills array from assessment results
 */
export const generateSkillsFromAssessments = (assessmentResults) => {
  const skills = [];

  Object.entries(assessmentResults).forEach(([key, result]) => {
    const skillName = SKILL_CATEGORY_MAP[key] || key.charAt(0).toUpperCase() + key.slice(1);
    const level = normalizeLevel(result.level);

    skills.push({
      skill_name: skillName,
      proficiency_level: level,
      score: result.score || 0,
      assessmentKey: key
    });
  });

  return skills;
};

/**
 * Normalize level names
 */
const normalizeLevel = (level) => {
  if (!level) return 'beginner';
  const normalized = String(level).toLowerCase().trim();
  
  if (normalized.includes('expert')) return 'expert';
  if (normalized.includes('advanced')) return 'advanced';
  if (normalized.includes('intermediate')) return 'intermediate';
  return 'beginner';
};

/**
 * Generate dynamic recommendations based on assessment skills
 */
export const generateDynamicRecommendations = (assessmentResults) => {
  const recommendations = [];
  const skillKeys = Object.keys(assessmentResults);

  if (skillKeys.length === 0) {
    return [
      {
        career: 'Software Developer',
        score: 0.65,
        explanation: 'Take assessments to get personalized recommendations.',
        skillBased: false
      }
    ];
  }

  // Primary career based on top scoring assessment
  let topSkill = '';
  let topScore = 0;
  
  Object.entries(assessmentResults).forEach(([key, result]) => {
    if ((result.score || 0) > topScore) {
      topScore = result.score;
      topSkill = key;
    }
  });

  const primaryCareer = SKILL_TO_CAREER[topSkill] || 'Full Stack Developer';
  const primaryScore = (topScore || 70) / 100;

  recommendations.push({
    career: primaryCareer,
    score: Math.min(primaryScore, 0.95),
    explanation: `You're showing strong ${SKILL_CATEGORY_MAP[topSkill] || topSkill} skills that align well with this role.`,
    skillBased: true
  });

  // Secondary recommendations based on other skills
  const otherSkills = skillKeys.filter(key => key !== topSkill);
  const careerSet = new Set([primaryCareer]);

  otherSkills.slice(0, 2).forEach(key => {
    const career = SKILL_TO_CAREER[key];
    if (career && !careerSet.has(career)) {
      const score = (assessmentResults[key].score || 70) / 100;
      recommendations.push({
        career,
        score: Math.min(score * 0.9, 0.90),
        explanation: `Your ${SKILL_CATEGORY_MAP[key] || key} background opens doors to ${career} roles.`,
        skillBased: true
      });
      careerSet.add(career);
    }
  });

  return recommendations.length ? recommendations : [
    {
      career: 'Full Stack Developer',
      score: (topScore || 70) / 100,
      explanation: 'Based on your assessment performance, this is a great fit.',
      skillBased: true
    }
  ];
};

/**
 * Generate dynamic roadmap phases based on user level
 */
export const generateDynamicRoadmapPhases = (userLevel) => {
  const baseRoadmap = {
    Beginner: [
      'Learn fundamentals',
      'Complete mini-projects',
      'Build foundational knowledge'
    ],
    Intermediate: [
      'Complete advanced tutorials',
      'Build full-featured projects',
      'Practice problem-solving'
    ],
    Advanced: [
      'Contribute to open source',
      'Design complex systems',
      'Lead technical initiatives'
    ],
    Expert: [
      'Architect solutions',
      'Mentor others',
      'Innovate and lead'
    ]
  };

  return baseRoadmap[userLevel] || baseRoadmap.Beginner;
};

/**
 * Generate roadmap status based on assessment completion
 */
export const generateRoadmapItems = (assessmentResults, userLevel) => {
  const assessmentCount = Object.keys(assessmentResults).length;
  
  const items = [
    {
      title: 'Complete all relevant skill assessments',
      status: assessmentCount >= 2 ? 'Completed' : assessmentCount >= 1 ? 'In Progress' : 'Locked'
    },
    {
      title: 'Master primary skill with practice projects',
      status: assessmentCount >= 2 && (Math.max(...Object.values(assessmentResults).map(r => r.score || 0)) >= 80) ? 'In Progress' : 'Locked'
    },
    {
      title: 'Build portfolio and transition to next level',
      status: assessmentCount >= 3 && userLevel !== 'Beginner' ? 'In Progress' : 'Locked'
    }
  ];

  return items;
};

/**
 * Generate skill gaps based on assessment results
 */
export const generateSkillGaps = (assessmentResults) => {
  const gaps = [];

  // Find skills with lower scores
  Object.entries(assessmentResults).forEach(([key, result]) => {
    const score = result.score || 0;
    if (score < 70) {
      const skillName = SKILL_CATEGORY_MAP[key] || key;
      gaps.push({
        name: `Advanced ${skillName}`,
        priority: 'high'
      });
    }
  });

  // Add complementary missing skills
  const recommendedSkills = {
    javascript: ['React', 'Node.js', 'TypeScript'],
    react: ['JavaScript', 'CSS', 'Node.js'],
    python: ['Django', 'Data Science Libraries', 'SQL'],
    datascience: ['Python', 'SQL', 'Statistics']
  };

  const topSkill = Object.entries(assessmentResults).sort(
    ([, a], [, b]) => (b.score || 0) - (a.score || 0)
  )[0]?.[0];

  if (topSkill && recommendedSkills[topSkill]) {
    recommendedSkills[topSkill].forEach(skill => {
      if (!gaps.find(g => g.name === skill)) {
        gaps.push({
          name: skill,
          priority: 'medium'
        });
      }
    });
  }

  return gaps.slice(0, 5); // Return top 5 gaps
};

/**
 * Calculate overall career match percentage
 */
export const calculateCareerMatch = (assessmentResults, userLevel) => {
  if (Object.keys(assessmentResults).length === 0) {
    return 0;
  }

  const scores = Object.values(assessmentResults).map(r => r.score || 0);
  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

  // Boost match based on level
  const levelBoost = {
    Expert: 1.0,
    Advanced: 0.95,
    Intermediate: 0.85,
    Beginner: 0.70
  };

  const boosted = avgScore * (levelBoost[userLevel] || 0.70);
  return Math.min(Math.round(boosted), 95);
};

/**
 * Generate profile name and title from assessments
 */
export const generateProfileFromAssessments = (assessmentResults, recommendations) => {
  const level = determineLevelFromScores(assessmentResults);
  const primaryCareer = recommendations[0]?.career || 'Developer';

  return {
    full_name: 'Assessment User',
    career_field: primaryCareer,
    level,
    skillCount: Object.keys(assessmentResults).length,
    assessmentCount: Object.keys(assessmentResults).length
  };
};

/**
 * Analyze complete assessment profile
 */
export const analyzeAssessmentProfile = () => {
  const assessmentResults = getAssessmentResults();
  const hasAssessments = Object.keys(assessmentResults).length > 0;

  if (!hasAssessments) {
    return {
      hasData: false,
      assessmentResults: {},
      skills: [],
      level: 'Beginner',
      recommendations: [],
      careerMatch: 0,
      profile: {
        full_name: 'New User',
        career_field: 'Exploring Roles',
        level: 'Beginner'
      },
      roadmapItems: [],
      skillGaps: [],
      roadmapPhases: generateDynamicRoadmapPhases('Beginner')
    };
  }

  const level = determineLevelFromScores(assessmentResults);
  const skills = generateSkillsFromAssessments(assessmentResults);
  const recommendations = generateDynamicRecommendations(assessmentResults, level);
  const careerMatch = calculateCareerMatch(assessmentResults, level);
  const profile = generateProfileFromAssessments(assessmentResults, recommendations);
  const roadmapItems = generateRoadmapItems(assessmentResults, level);
  const skillGaps = generateSkillGaps(assessmentResults);
  const roadmapPhases = generateDynamicRoadmapPhases(level);

  return {
    hasData: true,
    assessmentResults,
    skills,
    level,
    recommendations,
    careerMatch,
    profile,
    roadmapItems,
    skillGaps,
    roadmapPhases
  };
};

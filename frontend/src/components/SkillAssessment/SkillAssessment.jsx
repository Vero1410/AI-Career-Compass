import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { careerAPI, userAPI } from '../../services/api';
import '../../styles/SkillAssessment.css';

const LOCAL_STORAGE_RESULTS_KEY = 'assessment_results';

const QUESTION_BANK = {
  javascript: [
    {
      id: 'js-1',
      question_text: 'Which method converts a JSON string to a JavaScript object?',
      option_a: 'JSON.stringify()',
      option_b: 'JSON.parse()',
      option_c: 'JSON.convert()',
      option_d: 'JSON.decode()',
      correct_answer: 'B'
    },
    {
      id: 'js-2',
      question_text: 'What is the output type of typeof null?',
      option_a: 'null',
      option_b: 'undefined',
      option_c: 'object',
      option_d: 'boolean',
      correct_answer: 'C'
    },
    {
      id: 'js-3',
      question_text: 'Which keyword creates a block-scoped variable?',
      option_a: 'var',
      option_b: 'let',
      option_c: 'function',
      option_d: 'const and let both',
      correct_answer: 'D'
    },
    {
      id: 'js-4',
      question_text: 'Which array method creates a new array with transformed values?',
      option_a: 'forEach()',
      option_b: 'map()',
      option_c: 'filter()',
      option_d: 'reduce()',
      correct_answer: 'B'
    },
    {
      id: 'js-5',
      question_text: 'What does === check in JavaScript?',
      option_a: 'Value only',
      option_b: 'Type only',
      option_c: 'Value and type',
      option_d: 'Reference only',
      correct_answer: 'C'
    },
    {
      id: 'js-6',
      question_text: 'Which function schedules code to run after a delay?',
      option_a: 'setInterval()',
      option_b: 'setTimeout()',
      option_c: 'delay()',
      option_d: 'queueTask()',
      correct_answer: 'B'
    },
    {
      id: 'js-7',
      question_text: 'What does the spread operator (...) do for arrays?',
      option_a: 'Sorts elements',
      option_b: 'Expands elements',
      option_c: 'Removes duplicates',
      option_d: 'Converts to string',
      correct_answer: 'B'
    },
    {
      id: 'js-8',
      question_text: 'Which statement about promises is true?',
      option_a: 'They only handle synchronous code',
      option_b: 'They represent eventual completion/failure of async operations',
      option_c: 'They replace functions',
      option_d: 'They cannot be chained',
      correct_answer: 'B'
    },
    {
      id: 'js-9',
      question_text: 'Which method adds an element to the end of an array?',
      option_a: 'shift()',
      option_b: 'unshift()',
      option_c: 'push()',
      option_d: 'pop()',
      correct_answer: 'C'
    },
    {
      id: 'js-10',
      question_text: 'Which keyword is used to handle errors in async/await?',
      option_a: 'catch inside try/catch',
      option_b: 'throw only',
      option_c: 'finally only',
      option_d: 'if/else',
      correct_answer: 'A'
    }
  ],
  python: [
    {
      id: 'py-1',
      question_text: 'Which data type is immutable in Python?',
      option_a: 'list',
      option_b: 'dict',
      option_c: 'set',
      option_d: 'tuple',
      correct_answer: 'D'
    },
    {
      id: 'py-2',
      question_text: 'What does len() return?',
      option_a: 'Data type',
      option_b: 'Number of items',
      option_c: 'Maximum value',
      option_d: 'Memory size',
      correct_answer: 'B'
    },
    {
      id: 'py-3',
      question_text: 'Which keyword defines a function?',
      option_a: 'func',
      option_b: 'define',
      option_c: 'def',
      option_d: 'lambda',
      correct_answer: 'C'
    },
    {
      id: 'py-4',
      question_text: 'Which structure stores key-value pairs?',
      option_a: 'list',
      option_b: 'tuple',
      option_c: 'dict',
      option_d: 'str',
      correct_answer: 'C'
    },
    {
      id: 'py-5',
      question_text: 'Which operator is used for floor division?',
      option_a: '/',
      option_b: '//',
      option_c: '%',
      option_d: '**',
      correct_answer: 'B'
    },
    {
      id: 'py-6',
      question_text: 'What is the correct way to start a for loop over a list x?',
      option_a: 'for i in x:',
      option_b: 'for (i=0; i<x; i++):',
      option_c: 'foreach i in x:',
      option_d: 'loop i in x:',
      correct_answer: 'A'
    },
    {
      id: 'py-7',
      question_text: 'Which keyword is used for exception handling?',
      option_a: 'catch',
      option_b: 'try/except',
      option_c: 'handle',
      option_d: 'error',
      correct_answer: 'B'
    },
    {
      id: 'py-8',
      question_text: 'What does list.append(x) do?',
      option_a: 'Adds x at end',
      option_b: 'Adds x at beginning',
      option_c: 'Removes x',
      option_d: 'Sorts list',
      correct_answer: 'A'
    },
    {
      id: 'py-9',
      question_text: 'Which value represents boolean false?',
      option_a: 'false',
      option_b: 'False',
      option_c: '0 only',
      option_d: 'None only',
      correct_answer: 'B'
    },
    {
      id: 'py-10',
      question_text: 'What is the output type of input()?',
      option_a: 'int',
      option_b: 'float',
      option_c: 'str',
      option_d: 'bool',
      correct_answer: 'C'
    }
  ],
  react: [
    {
      id: 'react-1',
      question_text: 'What is React primarily used for?',
      option_a: 'Database management',
      option_b: 'Building user interfaces',
      option_c: 'Server configuration',
      option_d: 'CSS preprocessing',
      correct_answer: 'B'
    },
    {
      id: 'react-2',
      question_text: 'Which hook is used to manage local component state?',
      option_a: 'useEffect',
      option_b: 'useContext',
      option_c: 'useState',
      option_d: 'useRef',
      correct_answer: 'C'
    },
    {
      id: 'react-3',
      question_text: 'Props in React are:',
      option_a: 'Mutable',
      option_b: 'Read-only',
      option_c: 'Global variables',
      option_d: 'Always numbers',
      correct_answer: 'B'
    },
    {
      id: 'react-4',
      question_text: 'Which hook handles side effects?',
      option_a: 'useMemo',
      option_b: 'useCallback',
      option_c: 'useReducer',
      option_d: 'useEffect',
      correct_answer: 'D'
    },
    {
      id: 'react-5',
      question_text: 'Keys in list rendering help React to:',
      option_a: 'Apply CSS',
      option_b: 'Track item identity efficiently',
      option_c: 'Fetch data',
      option_d: 'Handle authentication',
      correct_answer: 'B'
    },
    {
      id: 'react-6',
      question_text: 'What does JSX compile to?',
      option_a: 'Plain HTML files',
      option_b: 'SQL',
      option_c: 'JavaScript function calls',
      option_d: 'Python code',
      correct_answer: 'C'
    },
    {
      id: 'react-7',
      question_text: 'Which hook can store mutable values without causing rerenders?',
      option_a: 'useRef',
      option_b: 'useState',
      option_c: 'useEffect',
      option_d: 'useLayoutEffect',
      correct_answer: 'A'
    },
    {
      id: 'react-8',
      question_text: 'State updates in React are generally:',
      option_a: 'Always synchronous',
      option_b: 'Potentially batched and asynchronous',
      option_c: 'Impossible in function components',
      option_d: 'Only allowed once',
      correct_answer: 'B'
    },
    {
      id: 'react-9',
      question_text: 'What is controlled input in React?',
      option_a: 'Input managed by DOM only',
      option_b: 'Input value bound to React state',
      option_c: 'Read-only input',
      option_d: 'Input with no onChange',
      correct_answer: 'B'
    },
    {
      id: 'react-10',
      question_text: 'React Router is used for:',
      option_a: 'Database routing',
      option_b: 'Client-side navigation',
      option_c: 'API gateway routing only',
      option_d: 'State management',
      correct_answer: 'B'
    }
  ],
  datascience: [
    {
      id: 'ds-1',
      question_text: 'Which library is widely used for tabular data analysis in Python?',
      option_a: 'Pandas',
      option_b: 'Matplotlib',
      option_c: 'Flask',
      option_d: 'Requests',
      correct_answer: 'A'
    },
    {
      id: 'ds-2',
      question_text: 'What does CSV stand for?',
      option_a: 'Character Separated Values',
      option_b: 'Comma Separated Values',
      option_c: 'Column Structured Values',
      option_d: 'Compact Storage Values',
      correct_answer: 'B'
    },
    {
      id: 'ds-3',
      question_text: 'Which metric is commonly used for classification accuracy?',
      option_a: 'Mean Squared Error',
      option_b: 'R-squared',
      option_c: 'Accuracy score',
      option_d: 'Silhouette score',
      correct_answer: 'C'
    },
    {
      id: 'ds-4',
      question_text: 'Train-test split is used to:',
      option_a: 'Increase dataset size',
      option_b: 'Evaluate model generalization',
      option_c: 'Visualize data',
      option_d: 'Remove outliers',
      correct_answer: 'B'
    },
    {
      id: 'ds-5',
      question_text: 'Which algorithm is commonly used for linear regression?',
      option_a: 'K-Means',
      option_b: 'Logistic Regression',
      option_c: 'Ordinary Least Squares',
      option_d: 'DBSCAN',
      correct_answer: 'C'
    },
    {
      id: 'ds-6',
      question_text: 'What is overfitting?',
      option_a: 'Model performs well on training and poor on new data',
      option_b: 'Model performs poorly everywhere',
      option_c: 'Model uses too little data',
      option_d: 'Model has no parameters',
      correct_answer: 'A'
    },
    {
      id: 'ds-7',
      question_text: 'Which chart is most suitable for showing data distribution?',
      option_a: 'Histogram',
      option_b: 'Pie chart',
      option_c: 'Radar chart',
      option_d: 'Treemap',
      correct_answer: 'A'
    },
    {
      id: 'ds-8',
      question_text: 'What does NaN usually represent?',
      option_a: 'A large number',
      option_b: 'Missing or undefined numeric value',
      option_c: 'A string value',
      option_d: 'Negative number',
      correct_answer: 'B'
    },
    {
      id: 'ds-9',
      question_text: 'Which library is commonly used for machine learning in Python?',
      option_a: 'scikit-learn',
      option_b: 'BeautifulSoup',
      option_c: 'Django',
      option_d: 'Selenium',
      correct_answer: 'A'
    },
    {
      id: 'ds-10',
      question_text: 'Precision in classification measures:',
      option_a: 'Correct positives among predicted positives',
      option_b: 'Correct negatives among all negatives',
      option_c: 'Overall model training time',
      option_d: 'Feature importance rank only',
      correct_answer: 'A'
    }
  ]
};

const ROADMAP_BY_LEVEL = {
  Beginner: {
    title: 'Start with fundamentals',
    items: ['Basics tutorials', 'Beginner courses', 'Practice problems']
  },
  Intermediate: {
    title: 'Strengthen core concepts',
    items: ['Build projects', 'Solve real-world problems', 'Learn advanced topics']
  },
  Expert: {
    title: 'Advance to mastery',
    items: ['System design', 'Open source contributions', 'Build portfolio projects', 'Mock interviews']
  }
};

const ROADMAP_SKILL_CONFIG = {
  javascript: { career: 'Software Engineer', defaultLevel: 'beginner' },
  python: { career: 'Data Scientist', defaultLevel: 'beginner' },
  react: { career: 'Frontend Developer', defaultLevel: 'intermediate' },
  datascience: { career: 'Data Scientist', defaultLevel: 'intermediate' }
};

const SCORE_BANDS = {
  low: { max: 49, emphasis: 'Foundations first' },
  medium: { max: 79, emphasis: 'Build practical depth' },
  high: { max: 100, emphasis: 'Advance toward specialization' }
};

const SKILL_FOCUS_BY_ASSESSMENT = {
  javascript: ['JavaScript', 'Problem Solving', 'APIs', 'Asynchronous Programming'],
  python: ['Python', 'Data Structures', 'Debugging', 'Automation'],
  react: ['React', 'Component Architecture', 'State Management', 'Frontend Testing'],
  datascience: ['Python', 'Statistics', 'Machine Learning', 'Data Visualization']
};

const deriveAssessmentKey = (assessment) => {
  const text = `${assessment?.name || ''} ${assessment?.description || ''}`.toLowerCase();
  if (text.includes('javascript')) return 'javascript';
  if (text.includes('python')) return 'python';
  if (text.includes('react')) return 'react';
  if (text.includes('data')) return 'datascience';
  return 'javascript';
};

const getLevelFromPercentage = (percentage) => {
  if (percentage <= 49) {
    return { label: 'Beginner', emoji: '🟢' };
  }
  if (percentage <= 79) {
    return { label: 'Intermediate', emoji: '🟡' };
  }
  return { label: 'Expert', emoji: '🔴' };
};

const getScoreBand = (score) => {
  if (score <= SCORE_BANDS.low.max) return 'low';
  if (score <= SCORE_BANDS.medium.max) return 'medium';
  return 'high';
};

const normalizeSkillName = (value) => String(value || '').trim().toLowerCase();

const proficiencyToRank = (value) => {
  const level = String(value || '').toLowerCase();
  if (level === 'expert') return 4;
  if (level === 'advanced') return 3;
  if (level === 'intermediate') return 2;
  if (level === 'beginner') return 1;
  return 0;
};

const rankToLabel = (rank) => {
  if (rank >= 4) return 'Expert';
  if (rank === 3) return 'Advanced';
  if (rank === 2) return 'Intermediate';
  if (rank === 1) return 'Beginner';
  return 'Not started';
};

const deriveRoadmapSkillGaps = (result, skillGapData) => {
  const focusSkills = SKILL_FOCUS_BY_ASSESSMENT[result.skillKey] || [];
  const skillGapItems = skillGapData?.gap_skills || skillGapData?.missing_skills || [];
  const missingSkills = skillGapItems
    .map((item) => (typeof item === 'string' ? item : item.skill))
    .filter(Boolean);

  if (result.score <= 49) {
    return [...new Set([...focusSkills.slice(0, 3), ...missingSkills.slice(0, 4)])];
  }
  if (result.score <= 79) {
    return [...new Set([...missingSkills.slice(0, 4), ...focusSkills.slice(0, 2)])];
  }
  return [...new Set([...missingSkills.slice(0, 3), 'System Design', 'Portfolio Projects'])];
};

const createFallbackRoadmap = (careerField, result, skillGaps) => {
  const scoreBand = getScoreBand(result.score);

  if (scoreBand === 'low') {
    return {
      career: careerField,
      short_term: [
        { title: 'Rebuild core fundamentals', duration_months: 2, difficulty: 'Beginner' },
        { title: 'Daily practice routine', duration_months: 2, difficulty: 'Beginner' }
      ],
      mid_term: [
        { title: 'Hands-on mini projects', duration_months: 3, difficulty: 'Beginner' }
      ],
      long_term: [
        { title: 'Capstone + interview basics', duration_months: 3, difficulty: 'Intermediate' }
      ],
      estimated_total_months: 10,
      skill_gaps: skillGaps
    };
  }

  if (scoreBand === 'medium') {
    return {
      career: careerField,
      short_term: [
        { title: 'Target top missing skills', duration_months: 2, difficulty: 'Intermediate' }
      ],
      mid_term: [
        { title: 'Build one production-style project', duration_months: 3, difficulty: 'Intermediate' }
      ],
      long_term: [
        { title: 'Portfolio polish + mock interviews', duration_months: 2, difficulty: 'Intermediate' }
      ],
      estimated_total_months: 7,
      skill_gaps: skillGaps
    };
  }

  return {
    career: careerField,
    short_term: [
      { title: 'Advance in specialization topics', duration_months: 2, difficulty: 'Advanced' }
    ],
    mid_term: [
      { title: 'Lead an end-to-end project', duration_months: 2, difficulty: 'Advanced' }
    ],
    long_term: [
      { title: 'Mentorship + interview mastery', duration_months: 2, difficulty: 'Advanced' }
    ],
    estimated_total_months: 6,
    skill_gaps: skillGaps
  };
};

const buildPersonalizedSkillMap = ({
  requiredSkills,
  userSkills,
  focusSkills,
  score
}) => {
  const requiredSkillMap = new Map();
  (requiredSkills || []).forEach((item) => {
    const name = String(item?.name || '').trim();
    if (!name) return;
    requiredSkillMap.set(normalizeSkillName(name), {
      name,
      targetRank: proficiencyToRank(item?.level || 'intermediate') || 2
    });
  });

  const userSkillMap = new Map();
  (userSkills || []).forEach((item) => {
    const name = String(item?.skill_name || item?.name || '').trim();
    if (!name) return;
    userSkillMap.set(normalizeSkillName(name), {
      name,
      currentRank: proficiencyToRank(item?.proficiency_level || item?.level)
    });
  });

  const scoreBand = getScoreBand(score);
  const desiredRankByBand = scoreBand === 'high' ? 3 : 2;

  (focusSkills || []).forEach((skillName) => {
    const key = normalizeSkillName(skillName);
    if (!requiredSkillMap.has(key)) {
      requiredSkillMap.set(key, {
        name: skillName,
        targetRank: desiredRankByBand
      });
    }
  });

  return Array.from(requiredSkillMap.entries()).map(([key, required]) => {
    const current = userSkillMap.get(key);
    const currentRank = current?.currentRank || 0;
    const targetRank = required.targetRank;
    const status = currentRank >= targetRank ? 'Strong' : currentRank > 0 ? 'Developing' : 'Missing';
    return {
      name: required.name,
      currentLevel: rankToLabel(currentRank),
      targetLevel: rankToLabel(targetRank),
      status,
      gap: Math.max(0, targetRank - currentRank)
    };
  });
};

const getStoredResults = () => {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_RESULTS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (err) {
    return {};
  }
};

const saveStoredResult = (assessmentKey, result) => {
  const current = getStoredResults();
  current[assessmentKey] = result;
  localStorage.setItem(LOCAL_STORAGE_RESULTS_KEY, JSON.stringify(current));
};

const SkillAssessment = () => {
  const navigate = useNavigate();
  const [assessments, setAssessments] = useState([]);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [testStarted, setTestStarted] = useState(false);
  const [testCompleted, setTestCompleted] = useState(false);
  const [result, setResult] = useState(null);
  const [previousAttempt, setPreviousAttempt] = useState(null);
  const [activeResultTab, setActiveResultTab] = useState('summary');
  const [personalizedLoading, setPersonalizedLoading] = useState(false);
  const [personalizedError, setPersonalizedError] = useState('');
  const [personalizedOutput, setPersonalizedOutput] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load assessments on mount
  useEffect(() => {
    fetchAssessments();
  }, []);

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/assessment/list');
      const data = await response.json();
      setAssessments(data.assessments || []);
    } catch (err) {
      console.error('Error loading assessments:', err);
      setAssessments([
        {
          id: 1,
          name: 'JavaScript Fundamentals',
          description: 'Test your knowledge of JavaScript basics',
          skill_category: 'Software Engineer',
          difficulty_level: 'Beginner',
          total_questions: 10,
          passing_score: 70,
          key: 'javascript'
        },
        {
          id: 2,
          name: 'React.js Assessment',
          description: 'Evaluate your React components and hooks skills',
          skill_category: 'Software Engineer',
          difficulty_level: 'Intermediate',
          total_questions: 10,
          passing_score: 70,
          key: 'react'
        },
        {
          id: 3,
          name: 'Python Basics',
          description: 'Assess Python fundamentals',
          skill_category: 'Data Scientist',
          difficulty_level: 'Beginner',
          total_questions: 10,
          passing_score: 70,
          key: 'python'
        },
        {
          id: 4,
          name: 'Data Science Foundations',
          description: 'Assess core data science concepts and workflows',
          skill_category: 'Data Scientist',
          difficulty_level: 'Intermediate',
          total_questions: 10,
          passing_score: 70,
          key: 'datascience'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const startAssessment = async (assessmentId) => {
    try {
      setLoading(true);
      setError('');
      const assessment = assessments.find(a => a.id === assessmentId);
      const assessmentKey = assessment?.key || deriveAssessmentKey(assessment);
      const assessmentWithKey = {
        ...assessment,
        key: assessmentKey,
        total_questions: 10
      };
      setSelectedAssessment(assessmentWithKey);

      const selectedQuestions = (QUESTION_BANK[assessmentKey] || []).slice(0, 10);
      if (selectedQuestions.length === 0) {
        setError('No questions found for this assessment.');
        return;
      }

      const stored = getStoredResults();
      setPreviousAttempt(stored[assessmentKey] || null);

      setQuestions(selectedQuestions);
      setAnswers({});
      setCurrentQuestion(0);
      setTestStarted(true);
      setTestCompleted(false);
      setResult(null);
      setActiveResultTab('summary');
      setPersonalizedError('');
      setPersonalizedOutput(null);
    } catch (err) {
      console.error('Error starting assessment:', err);
      setError('Failed to load assessment questions');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionId, answer) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }));
  };

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    }
  };

  const generatePersonalizedOutput = async (computedResult) => {
    setPersonalizedLoading(true);
    setPersonalizedError('');

    try {
      let profile = null;
      try {
        const profileRes = await userAPI.getProfile();
        profile = profileRes.data || null;
      } catch (profileErr) {
        console.warn('Could not load profile for personalization:', profileErr.message);
      }

      const preferredCareer =
        profile?.career_field ||
        selectedAssessment?.skill_category ||
        ROADMAP_SKILL_CONFIG[computedResult.skillKey]?.career ||
        'Software Engineer';

      const userSkills = profile?.skills || [];
      const focusSkills = SKILL_FOCUS_BY_ASSESSMENT[computedResult.skillKey] || [];

      let requiredSkills = [];
      try {
        const requiredRes = await careerAPI.getRequiredSkills(preferredCareer);
        requiredSkills = requiredRes.data?.skills || [];
      } catch (requiredErr) {
        console.warn('Could not load required skills:', requiredErr.message);
      }

      let skillGapData = null;
      try {
        const gapRes = await careerAPI.getSkillGap(preferredCareer);
        skillGapData = gapRes.data || null;
      } catch (gapErr) {
        console.warn('Could not load dynamic skill gap:', gapErr.message);
      }

      const roadmapSkillGaps = deriveRoadmapSkillGaps(computedResult, skillGapData);

      let roadmapData = null;
      try {
        const roadmapRes = await careerAPI.getRoadmap(preferredCareer, roadmapSkillGaps);
        roadmapData = roadmapRes.data;
      } catch (roadmapErr) {
        console.warn('Could not load roadmap API response, using fallback roadmap:', roadmapErr.message);
        roadmapData = createFallbackRoadmap(preferredCareer, computedResult, roadmapSkillGaps);
      }

      const skillMap = buildPersonalizedSkillMap({
        requiredSkills,
        userSkills,
        focusSkills: [...focusSkills, ...roadmapSkillGaps],
        score: computedResult.score
      });

      const firstName = (profile?.full_name || '').split(' ').filter(Boolean)[0] || 'Learner';

      setPersonalizedOutput({
        firstName,
        preferredCareer,
        roadmapData,
        skillMap,
        roadmapSkillGaps,
        scoreBand: getScoreBand(computedResult.score)
      });
    } catch (err) {
      console.error('Error generating personalized output:', err);
      setPersonalizedError('Unable to generate personalized roadmap and skill map right now.');
    } finally {
      setPersonalizedLoading(false);
    }
  };

  const submitAssessment = async () => {
    const totalQuestions = questions.length;
    const correctAnswers = questions.reduce((count, question) => {
      return count + (answers[question.id] === question.correct_answer ? 1 : 0);
    }, 0);

    const percentage = Math.round((correctAnswers / totalQuestions) * 100);
    const level = getLevelFromPercentage(percentage);
    const passingScore = selectedAssessment?.passing_score || 70;
    const passed = percentage >= passingScore;
    const roadmap = ROADMAP_BY_LEVEL[level.label];

    const computedResult = {
      test: selectedAssessment.name,
      skillKey: selectedAssessment.key,
      score: percentage,
      correctAnswers,
      totalQuestions,
      passed,
      passingScore,
      level: level.label,
      levelEmoji: level.emoji,
      roadmap
    };

    saveStoredResult(selectedAssessment.key, {
      test: selectedAssessment.name,
      score: percentage,
      level: level.label,
      date: new Date().toISOString()
    });

    setResult(computedResult);
    setTestCompleted(true);
    setTestStarted(false);
    setActiveResultTab('summary');
    await generatePersonalizedOutput(computedResult);
  };

  if (loading && assessments.length === 0) {
    return (
      <div className="skill-assessment-container">
        <div className="loading-spinner">Loading assessments...</div>
      </div>
    );
  }

  // Assessment Selection View
  if (!testStarted && !testCompleted) {
    return (
      <div className="skill-assessment-container">
        <button className="back-button" onClick={() => navigate('/dashboard')}>
          ← Back to Dashboard
        </button>

        <h1>Skill Assessments</h1>
        <p className="intro-text">
          Take these assessments to validate your skills and track your progress.
        </p>

        {error && <div className="error-message">{error}</div>}

        <div className="assessment-grid">
          {assessments.map(assessment => (
            <div key={assessment.id} className="assessment-card">
              <div className="card-header">
                <h3>{assessment.name}</h3>
                {assessment.difficulty_level &&
                  assessment.difficulty_level.toLowerCase() !== 'beginner' &&
                  assessment.difficulty_level.toLowerCase() !== 'intermediate' && (
                    <div className="difficulty-badge" data-level={assessment.difficulty_level.toLowerCase()}>
                      {assessment.difficulty_level}
                    </div>
                  )}
              </div>
              
              <p className="card-description">{assessment.description}</p>
              
              <div className="card-meta">
                <span className="meta-item">
                  <strong>Category:</strong> {assessment.skill_category}
                </span>
                <span className="meta-item">
                  <strong>Questions:</strong> {assessment.total_questions}
                </span>
                <span className="meta-item">
                  <strong>Pass Score:</strong> {assessment.passing_score}%
                </span>
              </div>

              <button
                className="start-assessment-btn"
                onClick={() => startAssessment(assessment.id)}
              >
                Start Assessment →
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Test Completion View
  if (testCompleted && result) {
    return (
      <div className="skill-assessment-container assessment-complete">
        <div className="result-container">
          <div className="result-header">
            <h1>{selectedAssessment.name}</h1>
          </div>

          <div className="result-score">
            <div className="score-value">
              {result.score}%
              <span className="score-percentage">{result.correctAnswers}/{result.totalQuestions} correct</span>
            </div>
            <p className="score-message">
              Keep going. Review the roadmap below and continue leveling up your skills.
            </p>
          </div>

          <div className="result-level">
            <div className="level-display">
              <span className="level-emoji">{result.levelEmoji}</span>
              <span className="level-label">{result.level}</span>
            </div>
            <button
              className="view-roadmap-btn"
              onClick={() => {
                const skill = result.skillKey || selectedAssessment?.key || 'javascript';
                navigate(`/roadmap?skill=${skill}`);
              }}
            >
              View Roadmap →
            </button>
          </div>

          <div className="result-details">
            <div className="result-tabs">
              <button
                className={`result-tab ${activeResultTab === 'summary' ? 'active' : ''}`}
                onClick={() => setActiveResultTab('summary')}
              >
                Summary
              </button>
              <button
                className={`result-tab ${activeResultTab === 'roadmap' ? 'active' : ''}`}
                onClick={() => setActiveResultTab('roadmap')}
              >
                Personalized Roadmap
              </button>
              <button
                className={`result-tab ${activeResultTab === 'skillmap' ? 'active' : ''}`}
                onClick={() => setActiveResultTab('skillmap')}
              >
                Career Skill Map
              </button>
            </div>

            {activeResultTab === 'summary' && (
              <div className="tab-panel">
                <div className="result-message">
                  <strong>Your Level:</strong> {result.level} {result.levelEmoji}
                </div>
                {previousAttempt && (
                  <div className="result-message">
                    <strong>Previous Attempt:</strong> {previousAttempt.score}% ({previousAttempt.level})
                  </div>
                )}
                <div className="roadmap-card">
                  <h3>{result.roadmap.title}</h3>
                  <ul>
                    {result.roadmap.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {activeResultTab === 'roadmap' && (
              <div className="tab-panel">
                {personalizedLoading && <p>Building your personalized roadmap...</p>}
                {!personalizedLoading && personalizedError && (
                  <div className="error-message">{personalizedError}</div>
                )}
                {!personalizedLoading && !personalizedError && personalizedOutput && (
                  <>
                    <p className="result-message personalized-line">
                      {personalizedOutput.firstName}, this roadmap is tailored to your {result.score}% score,
                      current level ({result.level}), and target role: <strong>{personalizedOutput.preferredCareer}</strong>.
                    </p>
                    <div className="roadmap-card">
                      <h3>Priority Focus</h3>
                      <ul>
                        {personalizedOutput.roadmapSkillGaps.slice(0, 5).map((skill) => (
                          <li key={skill}>{skill}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="roadmap-card">
                      <h3>Short Term (0-6 months)</h3>
                      <ul>
                        {(personalizedOutput.roadmapData?.short_term || []).slice(0, 4).map((step, idx) => (
                          <li key={`${step.title || 'short'}-${idx}`}>{step.title}</li>
                        ))}
                      </ul>
                      <h3>Mid Term (6-12 months)</h3>
                      <ul>
                        {(personalizedOutput.roadmapData?.mid_term || []).slice(0, 4).map((step, idx) => (
                          <li key={`${step.title || 'mid'}-${idx}`}>{step.title}</li>
                        ))}
                      </ul>
                      <h3>Long Term (12+ months)</h3>
                      <ul>
                        {(personalizedOutput.roadmapData?.long_term || []).slice(0, 4).map((step, idx) => (
                          <li key={`${step.title || 'long'}-${idx}`}>{step.title}</li>
                        ))}
                      </ul>
                      <button
                        className="primary-btn"
                        onClick={() => {
                          const skill = result.skillKey || selectedAssessment?.key || 'javascript';
                          const normalizedLevel = (result.level || '').toLowerCase();
                          const mappedConfig = ROADMAP_SKILL_CONFIG[skill] || null;
                          const career = personalizedOutput.preferredCareer || mappedConfig?.career || selectedAssessment?.skill_category || '';
                          const skillLevel = ['beginner', 'intermediate', 'expert'].includes(normalizedLevel)
                            ? normalizedLevel
                            : (mappedConfig?.defaultLevel || 'beginner');

                          navigate(`/roadmap/${skill}?skill=${skill}`, {
                            state: {
                              skill,
                              career,
                              skillLevel
                            }
                          });
                        }}
                      >
                        View Full Roadmap
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {activeResultTab === 'skillmap' && (
              <div className="tab-panel">
                {personalizedLoading && <p>Building your personalized skill map...</p>}
                {!personalizedLoading && personalizedError && (
                  <div className="error-message">{personalizedError}</div>
                )}
                {!personalizedLoading && !personalizedError && personalizedOutput && (
                  <>
                    <p className="result-message personalized-line">
                      Skill map for <strong>{personalizedOutput.preferredCareer}</strong> based on your current profile and this assessment.
                    </p>
                    <div className="skill-map-grid">
                      {personalizedOutput.skillMap.map((item) => (
                        <div key={item.name} className={`skill-map-card status-${item.status.toLowerCase()}`}>
                          <h4>{item.name}</h4>
                          <p><strong>Current:</strong> {item.currentLevel}</p>
                          <p><strong>Target:</strong> {item.targetLevel}</p>
                          <p><strong>Status:</strong> {item.status}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="result-actions">
            <button 
              className="primary-btn"
              onClick={() => {
                setTestCompleted(false);
                setTestStarted(true);
                setCurrentQuestion(0);
                setAnswers({});
                setResult(null);
              }}
            >
              Retake Test
            </button>
            <button 
              className="secondary-btn"
              onClick={() => navigate('/dashboard')}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Question View
  if (testStarted && questions.length > 0) {
    const question = questions[currentQuestion];
    const isAnswered = answers[question.id] !== undefined;

    return (
      <div className="skill-assessment-container assessment-test">
        <div className="test-header">
          <div className="test-info">
            <h3>{selectedAssessment.name}</h3>
            <p>Q{currentQuestion + 1}/{questions.length}</p>
          </div>
        </div>

        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
          ></div>
        </div>

        <div className="question-container">
          <h2>{question.question_text}</h2>
          
          <div className="options">
            {['option_a', 'option_b', 'option_c', 'option_d'].map((key, idx) => (
              <label key={key} className="option">
                <input
                  type="radio"
                  name="answer"
                  value={['A', 'B', 'C', 'D'][idx]}
                  checked={answers[question.id] === ['A', 'B', 'C', 'D'][idx]}
                  onChange={(e) => handleAnswerSelect(question.id, e.target.value)}
                />
                <span className="option-label">{question[key]}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="test-navigation">
          <button 
            className="nav-btn"
            onClick={handlePreviousQuestion}
            disabled={currentQuestion === 0}
          >
            ← Previous
          </button>

          <div className="question-indicators">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className={`indicator ${idx === currentQuestion ? 'current' : ''} ${answers[q.id] !== undefined ? 'answered' : ''}`}
              ></div>
            ))}
          </div>

          {currentQuestion === questions.length - 1 ? (
            <button 
              className="submit-btn"
              onClick={submitAssessment}
              disabled={!isAnswered}
            >
              Submit Assessment →
            </button>
          ) : (
            <button 
              className="nav-btn"
              onClick={handleNextQuestion}
              disabled={!isAnswered}
            >
              Next →
            </button>
          )}
        </div>
      </div>
    );
  }

  return null;
};

export default SkillAssessment;

/**
 * Assessment Routes
 * Skill assessments and test result recording
 */

const express = require('express');
const { query } = require('../config/database');
const { updateUserSkills } = require('../utils/userPersistence');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * Get all available assessments
 * GET /api/assessment/list
 */
router.get('/list', async (req, res) => {
  try {
    const result = await query(
      `SELECT 
        id, name, description, skill_category, difficulty_level, 
        total_questions, passing_score 
       FROM skill_assessments 
       ORDER BY skill_category, difficulty_level`
    );

    if (!result.rows.length) {
      // No DB seed yet, return demo assessments for first-time usage
      return res.json({
        assessments: [
          {
            id: 1,
            name: 'JavaScript Fundamentals',
            description: 'Test your knowledge of JavaScript basics',
            skill_category: 'Software Engineer',
            difficulty_level: 'Beginner',
            total_questions: 10,
            passing_score: 70
          },
          {
            id: 2,
            name: 'React.js Assessment',
            description: 'Evaluate your React components and hooks skills',
            skill_category: 'Software Engineer',
            difficulty_level: 'Intermediate',
            total_questions: 15,
            passing_score: 70
          },
          {
            id: 3,
            name: 'Python Basics',
            description: 'Assess Python fundamentals',
            skill_category: 'Data Scientist',
            difficulty_level: 'Beginner',
            total_questions: 12,
            passing_score: 70
          },
          {
            id: 5,
            name: 'Data Science Concepts',
            description: 'Evaluate ML concepts and data analysis',
            skill_category: 'Data Scientist',
            difficulty_level: 'Intermediate',
            total_questions: 15,
            passing_score: 70
          }
        ]
      });
    }

    res.json({ assessments: result.rows });
  } catch (err) {
    console.warn('Database error, returning demo assessments:', err.message);
    res.json({
      assessments: [
        {
          id: 1,
          name: 'JavaScript Fundamentals',
          description: 'Test your knowledge of JavaScript basics',
          skill_category: 'Software Engineer',
          difficulty_level: 'Beginner',
          total_questions: 10,
          passing_score: 70
        },
        {
          id: 2,
          name: 'React.js Assessment',
          description: 'Evaluate your React components and hooks skills',
          skill_category: 'Software Engineer',
          difficulty_level: 'Intermediate',
          total_questions: 15,
          passing_score: 70
        },
        {
          id: 3,
          name: 'Python Basics',
          description: 'Assess Python fundamentals',
          skill_category: 'Data Scientist',
          difficulty_level: 'Beginner',
          total_questions: 12,
          passing_score: 70
        },
        {
          id: 5,
          name: 'Data Science Concepts',
          description: 'Evaluate ML concepts and data analysis',
          skill_category: 'Data Scientist',
          difficulty_level: 'Intermediate',
          total_questions: 15,
          passing_score: 70
        }
      ]
    });
  }
});

/**
 * Get assessment questions
 * GET /api/assessment/:assessmentId/questions
 */
router.get('/:assessmentId/questions', async (req, res) => {
  try {
    const { assessmentId } = req.params;

    // Get assessment details
    const assessmentResult = await query(
      'SELECT * FROM skill_assessments WHERE id = $1',
      [assessmentId]
    );

    if (assessmentResult.rows.length === 0) {
      console.warn(`Assessment ${assessmentId} not found in DB, returning demo assessment`);
      return res.json({
        assessment: {
          id: assessmentId,
          name: 'Fallback Assessment',
          description: 'Demo assessment when DB is empty',
          skill_category: 'General',
          difficulty_level: 'Beginner',
          total_questions: 5,
          passing_score: 60
        },
        questions: [
          { id: 1, question_number: 1, question_text: 'What is JavaScript?', question_type: 'multiple_choice', option_a: 'A scripting language', option_b: 'A database', option_c: 'A design tool', option_d: 'An IDE' },
          { id: 2, question_number: 2, question_text: 'Which keyword declares a variable?', question_type: 'multiple_choice', option_a: 'var', option_b: 'let', option_c: 'const', option_d: 'All of the above' },
          { id: 3, question_number: 3, question_text: 'What is the value of 2 + 2?', question_type: 'multiple_choice', option_a: '3', option_b: '4', option_c: '22', option_d: 'Undefined' },
          { id: 4, question_number: 4, question_text: 'HTML is used for?', question_type: 'multiple_choice', option_a: 'Styling', option_b: 'Structure', option_c: 'Behavior', option_d: 'Server config' },
          { id: 5, question_number: 5, question_text: 'CSS controls?', question_type: 'multiple_choice', option_a: 'Database', option_b: 'Style', option_c: 'Logic', option_d: 'File system' }
        ]
      });
    }

    // Get questions (exclude correct answer from client)
    const questionsResult = await query(
      `SELECT 
        id, question_number, question_text, question_type,
        option_a, option_b, option_c, option_d 
       FROM assessment_questions 
       WHERE assessment_id = $1 
       ORDER BY question_number`,
      [assessmentId]
    );

    const questions = questionsResult.rows.length ? questionsResult.rows : [
      { id: 1, question_number: 1, question_text: 'What is JavaScript?', question_type: 'multiple_choice', option_a: 'A scripting language', option_b: 'A database', option_c: 'A design tool', option_d: 'An IDE' },
      { id: 2, question_number: 2, question_text: 'Which keyword declares a variable?', question_type: 'multiple_choice', option_a: 'var', option_b: 'let', option_c: 'const', option_d: 'All of the above' }
    ];

    res.json({
      assessment: assessmentResult.rows[0],
      questions
    });
  } catch (err) {
    console.warn('Error fetching questions:', err.message);
    res.status(500).json({ error: 'Failed to fetch assessment questions' });
  }
});

/**
 * Submit assessment answers and record results
 * POST /api/assessment/:assessmentId/submit
 */
router.post('/:assessmentId/submit', authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.userId || Date.now();
    const { assessmentId } = req.params;
    const { answers, timeTakenMinutes } = req.body;

    // Get assessment and questions
    const assessmentResult = await query(
      'SELECT * FROM skill_assessments WHERE id = $1',
      [assessmentId]
    );

    if (assessmentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Assessment not found' });
    }

    const assessment = assessmentResult.rows[0];

    // Get correct answers
    const questionsResult = await query(
      'SELECT id, correct_answer FROM assessment_questions WHERE assessment_id = $1',
      [assessmentId]
    );

    const questions = questionsResult.rows;
    let correctCount = 0;

    // Calculate score
    questions.forEach((q) => {
      if (answers[q.id] === q.correct_answer) {
        correctCount++;
      }
    });

    const percentage = Math.round((correctCount / assessment.total_questions) * 100);
    const passed = percentage >= assessment.passing_score;

    // Save result to database
    let resultId;
    try {
      const saveResult = await query(
        `INSERT INTO user_assessment_results 
         (user_id, assessment_id, score, total_questions, percentage, passed, 
          time_taken_minutes, answers_json, started_at, completed_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
         RETURNING id`,
        [
          userId,
          assessmentId,
          correctCount,
          assessment.total_questions,
          percentage,
          passed,
          timeTakenMinutes || null,
          JSON.stringify(answers)
        ]
      );
      resultId = saveResult.rows[0].id;
    } catch (dbError) {
      console.warn('Database save failed, using demo mode:', dbError.message);
      resultId = Date.now();
    }

    // If passed, add/update user skill
    if (passed) {
      try {
        // Extract skill name from assessment name
        const skillName = assessment.name.replace(' Assessment', '').replace(' Fundamentals', '').replace(' Test', '');
        const proficiencyLevel = assessment.difficulty_level.toLowerCase();

        await updateUserSkills(userId, [
          {
            skill_name: skillName,
            proficiency_level: proficiencyLevel
          }
        ]);
      } catch (skillError) {
        console.warn('Error updating skills:', skillError.message);
      }
    }

    res.json({
      resultId,
      message: `Assessment Completed! Score: ${correctCount}/${assessment.total_questions}`,
      score: correctCount,
      totalQuestions: assessment.total_questions,
      percentage,
      passed,
      passingScore: assessment.passing_score,
      skillAwarded: passed ? assessment.name.replace(' Assessment', '').replace(' Fundamentals', '') : null
    });
  } catch (err) {
    console.error('Assessment submission error:', err);
    res.status(500).json({ error: 'Failed to submit assessment' });
  }
});

/**
 * Get user's assessment history
 * GET /api/assessment/user/history
 */
router.get('/user/history', authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.userId || Date.now();

    const result = await query(
      `SELECT 
        uar.id, uar.score, uar.total_questions, uar.percentage, uar.passed,
        uar.time_taken_minutes, uar.completed_at,
        sa.name, sa.skill_category, sa.difficulty_level, sa.passing_score
       FROM user_assessment_results uar
       JOIN skill_assessments sa ON uar.assessment_id = sa.id
       WHERE uar.user_id = $1
       ORDER BY uar.completed_at DESC`,
      [userId]
    );

    res.json({ history: result.rows });
  } catch (err) {
    console.warn('History fetch error:', err.message);
    res.json({ history: [] });
  }
});

/**
 * Get assessment result details
 * GET /api/assessment/result/:resultId
 */
router.get('/result/:resultId', authMiddleware, async (req, res) => {
  try {
    const { resultId } = req.params;

    const result = await query(
      `SELECT 
        uar.*, sa.name, sa.description, sa.skill_category
       FROM user_assessment_results uar
       JOIN skill_assessments sa ON uar.assessment_id = sa.id
       WHERE uar.id = $1`,
      [resultId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Result not found' });
    }

    // Get correct answers for comparison
    const assessment = result.rows[0];
    const questionsResult = await query(
      `SELECT id, question_number, question_text, correct_answer, explanation
       FROM assessment_questions 
       WHERE assessment_id = $1 
       ORDER BY question_number`,
      [assessment.assessment_id]
    );

    res.json({
      result: assessment,
      questions: questionsResult.rows,
      userAnswers: assessment.answers_json
    });
  } catch (err) {
    console.error('Result fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch result' });
  }
});

/**
 * Get user's skill analysis based on assessments
 * GET /api/assessment/analysis
 */
router.get('/analysis', authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.userId || Date.now();

    const result = await query(
      `SELECT 
        sa.skill_category,
        COUNT(*) as total_assessments,
        SUM(CASE WHEN uar.passed = true THEN 1 ELSE 0 END) as passed_assessments,
        ROUND(AVG(uar.percentage)::numeric, 2) as average_percentage,
        MAX(uar.percentage) as best_score,
        MIN(uar.percentage) as worst_score
       FROM user_assessment_results uar
       JOIN skill_assessments sa ON uar.assessment_id = sa.id
       WHERE uar.user_id = $1
       GROUP BY sa.skill_category
       ORDER BY average_percentage DESC`,
      [userId]
    );

    res.json({
      skillAnalysis: result.rows,
      summary: {
        totalAssessmentsTaken: result.rows.reduce((sum, r) => sum + r.total_assessments, 0),
        categoriesCompleted: result.rows.length,
        averageScore: result.rows.length > 0 
          ? Math.round(result.rows.reduce((sum, r) => sum + parseFloat(r.average_percentage), 0) / result.rows.length)
          : 0
      }
    });
  } catch (err) {
    console.warn('Analysis error:', err.message);
    res.json({
      skillAnalysis: [],
      summary: {
        totalAssessmentsTaken: 0,
        categoriesCompleted: 0,
        averageScore: 0
      }
    });
  }
});

module.exports = router;

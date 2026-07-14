const express = require('express');
const { body } = require('express-validator');
const {
  createQuestion,
  getQuestions,
  updateQuestion,
  deleteQuestion,
  submitAnswer
} = require('../controllers/questionController');
const { auth, guardianAuth, childAuth } = require('../middleware/auth');

const router = express.Router();

// Create question (Guardian only)
router.post('/', guardianAuth, [
  body('lessonId').isMongoId().withMessage('Valid lesson ID is required'),
  body('question').trim().isLength({ min: 5 }).withMessage('Question must be at least 5 characters'),
  body('type').isIn(['multiple-choice', 'true-false', 'short-answer']).withMessage('Invalid question type')
], createQuestion);

// Get questions for a lesson
router.get('/lesson/:lessonId', auth, getQuestions);

// Update question (Guardian only)
router.put('/:id', guardianAuth, [
  body('question').optional().trim().isLength({ min: 5 }).withMessage('Question must be at least 5 characters')
], updateQuestion);

// Delete question (Guardian only)
router.delete('/:id', guardianAuth, deleteQuestion);

// Submit answer (Child only)
router.post('/submit', childAuth, [
  body('questionId').isMongoId().withMessage('Valid question ID is required'),
  body('answer').exists().withMessage('Answer is required')
], submitAnswer);

module.exports = router;
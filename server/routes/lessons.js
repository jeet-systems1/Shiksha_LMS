const express = require('express');
const { body } = require('express-validator');
const {
  createLesson,
  getLessons,
  getLessonById,
  updateLesson,
  deleteLesson,
  assignLesson
} = require('../controllers/lessonController');
const { auth, guardianAuth } = require('../middleware/auth');

const router = express.Router();

// Create lesson (Guardian only)
router.post('/', guardianAuth, [
  body('title').trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('content').trim().isLength({ min: 20 }).withMessage('Content must be at least 20 characters'),
  body('subject').trim().isLength({ min: 2 }).withMessage('Subject is required')
], createLesson);

// Get lessons
router.get('/', auth, getLessons);

// Get lesson by ID
router.get('/:id', auth, getLessonById);

// Update lesson (Guardian only)
router.put('/:id', guardianAuth, [
  body('title').optional().trim().isLength({ min: 3 }).withMessage('Title must be at least 3 characters'),
  body('description').optional().trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('content').optional().trim().isLength({ min: 20 }).withMessage('Content must be at least 20 characters')
], updateLesson);

// Delete lesson (Guardian only)
router.delete('/:id', guardianAuth, deleteLesson);

// Assign lesson to children (Guardian only)
router.post('/:id/assign', guardianAuth, [
  body('childIds').isArray().withMessage('Child IDs must be an array')
], assignLesson);

module.exports = router;
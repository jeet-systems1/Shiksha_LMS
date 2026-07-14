const { validationResult } = require('express-validator');
const Lesson = require('../models/Lesson');
const Question = require('../models/Question');
const Progress = require('../models/Progress');

const createLesson = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const lessonData = {
      ...req.body,
      guardianId: req.user._id
    };

    const lesson = new Lesson(lessonData);
    await lesson.save();

    res.status(201).json({
      message: 'Lesson created successfully',
      lesson
    });
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ message: 'Server error creating lesson' });
  }
};

const getLessons = async (req, res) => {
  try {
    const { subject, difficulty } = req.query;
    const filter = {};

    if (req.user.role === 'guardian') {
      filter.guardianId = req.user._id;
    } else {
      filter.assignedTo = req.user._id;
    }

    if (subject) filter.subject = subject;
    if (difficulty) filter.difficulty = difficulty;
    filter.isActive = true;

    const lessons = await Lesson.find(filter)
      .populate('guardianId', 'name')
      .sort({ order: 1, createdAt: -1 });

    res.json({ lessons });
  } catch (error) {
    console.error('Get lessons error:', error);
    res.status(500).json({ message: 'Server error fetching lessons' });
  }
};

const getLessonById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const lesson = await Lesson.findById(id)
      .populate('guardianId', 'name')
      .populate('assignedTo', 'name');

    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    // Check access permissions
    if (req.user.role === 'guardian' && lesson.guardianId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.user.role === 'child' && !lesson.assignedTo.some(child => child._id.toString() === req.user._id.toString())) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get questions for this lesson
    const questions = await Question.find({ lessonId: id, isActive: true })
      .sort({ order: 1 });

    // Get progress for child
    let progress = null;
    if (req.user.role === 'child') {
      progress = await Progress.findOne({ userId: req.user._id, lessonId: id });
    }

    res.json({ lesson, questions, progress });
  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({ message: 'Server error fetching lesson' });
  }
};

const updateLesson = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    
    // Validate ObjectId
    if (!id || !id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid lesson ID format' });
    }
    
    const lesson = await Lesson.findOne({ _id: id, guardianId: req.user._id });
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found or access denied' });
    }

    // Extract only the fields we want to update
    const {
      title,
      description,
      content,
      contentType,
      videoUrl,
      subject,
      difficulty,
      estimatedDuration,
      tags,
      order,
      isActive
    } = req.body;

    // Update only the allowed fields
    if (title !== undefined) lesson.title = title;
    if (description !== undefined) lesson.description = description;
    if (content !== undefined) lesson.content = content;
    if (contentType !== undefined) lesson.contentType = contentType;
    if (videoUrl !== undefined) lesson.videoUrl = videoUrl;
    if (subject !== undefined) lesson.subject = subject;
    if (difficulty !== undefined) lesson.difficulty = difficulty;
    if (estimatedDuration !== undefined) lesson.estimatedDuration = estimatedDuration;
    if (tags !== undefined) lesson.tags = tags;
    if (order !== undefined) lesson.order = order;
    if (isActive !== undefined) lesson.isActive = isActive;

    await lesson.save();

    res.json({
      message: 'Lesson updated successfully',
      lesson
    });
  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({ 
      message: 'Server error updating lesson',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

const deleteLesson = async (req, res) => {
  try {
    const { id } = req.params;
    
    const lesson = await Lesson.findOne({ _id: id, guardianId: req.user._id });
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    lesson.isActive = false;
    await lesson.save();

    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ message: 'Server error deleting lesson' });
  }
};

const assignLesson = async (req, res) => {
  try {
    const { id } = req.params;
    const { childIds } = req.body;

    const lesson = await Lesson.findOne({ _id: id, guardianId: req.user._id });
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    lesson.assignedTo = childIds;
    await lesson.save();

    res.json({
      message: 'Lesson assigned successfully',
      lesson
    });
  } catch (error) {
    console.error('Assign lesson error:', error);
    res.status(500).json({ message: 'Server error assigning lesson' });
  }
};

module.exports = {
  createLesson,
  getLessons,
  getLessonById,
  updateLesson,
  deleteLesson,
  assignLesson
};
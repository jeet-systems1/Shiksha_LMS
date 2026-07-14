const { validationResult } = require('express-validator');
const Question = require('../models/Question');
const Lesson = require('../models/Lesson');
const Progress = require('../models/Progress');

const createQuestion = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { lessonId } = req.body;

    // Verify lesson belongs to guardian
    const lesson = await Lesson.findOne({ _id: lessonId, guardianId: req.user._id });
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    const question = new Question(req.body);
    await question.save();

    res.status(201).json({
      message: 'Question created successfully',
      question
    });
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({ message: 'Server error creating question' });
  }
};

const getQuestions = async (req, res) => {
  try {
    const { lessonId } = req.params;

    // Verify access to lesson
    const lesson = await Lesson.findById(lessonId);
    if (!lesson) {
      return res.status(404).json({ message: 'Lesson not found' });
    }

    if (req.user.role === 'guardian' && lesson.guardianId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (req.user.role === 'child' && !lesson.assignedTo.includes(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const questions = await Question.find({ lessonId, isActive: true })
      .sort({ order: 1 });

    // For children, don't send correct answers
    if (req.user.role === 'child') {
      questions.forEach(question => {
        if (question.type === 'multiple-choice') {
          question.options = question.options.map(option => ({
            text: option.text,
            _id: option._id
          }));
        }
        question.correctAnswer = undefined;
      });
    }

    res.json({ questions });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({ message: 'Server error fetching questions' });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    
    const question = await Question.findById(id).populate('lessonId');
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Verify lesson belongs to guardian
    if (question.lessonId.guardianId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Only update allowed fields (prevent mass assignment)
    const { question: questionText, type, options, correctAnswer, explanation, points, difficulty, order } = req.body;
    if (questionText !== undefined) question.question = questionText;
    if (type !== undefined) question.type = type;
    if (options !== undefined) question.options = options;
    if (correctAnswer !== undefined) question.correctAnswer = correctAnswer;
    if (explanation !== undefined) question.explanation = explanation;
    if (points !== undefined) question.points = points;
    if (difficulty !== undefined) question.difficulty = difficulty;
    if (order !== undefined) question.order = order;

    await question.save();

    res.json({
      message: 'Question updated successfully',
      question
    });
  } catch (error) {
    console.error('Update question error:', error);
    res.status(500).json({ message: 'Server error updating question' });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    
    const question = await Question.findById(id).populate('lessonId');
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Verify lesson belongs to guardian
    if (question.lessonId.guardianId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    question.isActive = false;
    await question.save();

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({ message: 'Server error deleting question' });
  }
};

const submitAnswer = async (req, res) => {
  try {
    const { questionId, answer } = req.body;
    
    const question = await Question.findById(questionId).populate('lessonId');
    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Verify child has access to this lesson
    if (!question.lessonId.assignedTo.includes(req.user._id)) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if answer is correct
    let isCorrect = false;
    if (question.type === 'multiple-choice') {
      const selectedOption = question.options.find(opt => opt._id.toString() === answer);
      isCorrect = selectedOption && selectedOption.isCorrect;
    } else {
      isCorrect = question.correctAnswer.toLowerCase().trim() === answer.toLowerCase().trim();
    }

    // Update or create progress
    let progress = await Progress.findOne({ 
      userId: req.user._id, 
      lessonId: question.lessonId._id 
    });

    if (!progress) {
      progress = new Progress({
        userId: req.user._id,
        lessonId: question.lessonId._id,
        status: 'in-progress'
      });
    }

    // Check if this question was already answered
    const alreadyAnswered = progress.answers.some(
      a => a.questionId.toString() === questionId
    );

    // Add answer to progress
    progress.answers.push({
      questionId,
      answer,
      isCorrect
    });

    progress.attempts += 1;
    progress.lastAttempt = new Date();

    // Only count each question once toward totals
    if (!alreadyAnswered) {
      progress.totalQuestions += 1;
      if (isCorrect) {
        progress.correctAnswers += 1;
      }
    } else if (isCorrect) {
      // Re-attempt: if now correct but wasn't before, update
      const prevAnswer = progress.answers.find(
        a => a.questionId.toString() === questionId && !a.isCorrect
      );
      if (prevAnswer) {
        progress.correctAnswers += 1;
      }
    }

    await progress.save();

    res.json({
      message: 'Answer submitted successfully',
      isCorrect,
      explanation: question.explanation,
      // Only reveal correct answer on wrong attempt, never reveal isCorrect flag on options
      correctAnswer: isCorrect ? null : (question.type === 'short-answer' ? question.correctAnswer : null)
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ message: 'Server error submitting answer' });
  }
};

module.exports = {
  createQuestion,
  getQuestions,
  updateQuestion,
  deleteQuestion,
  submitAnswer
};
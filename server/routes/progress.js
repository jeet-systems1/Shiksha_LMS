const express = require('express');
const mongoose = require('mongoose');
const Progress = require('../models/Progress');
const Activity = require('../models/Activity');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Get progress for a specific lesson
router.get('/lesson/:lessonId', auth, async (req, res) => {
  try {
    const { lessonId } = req.params;
    let userId = req.user._id;

    // If guardian, they can specify child ID
    if (req.user.role === 'guardian' && req.query.childId) {
      userId = req.query.childId;
    }

    const progress = await Progress.findOne({ userId, lessonId })
      .populate('lessonId', 'title subject')
      .populate('userId', 'name');

    res.json({ progress });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ message: 'Server error fetching progress' });
  }
});

// Get all progress for user
router.get('/user/:userId?', auth, async (req, res) => {
  try {
    let userId = req.params.userId || req.user._id;

    // If guardian, they can view their children's progress
    if (req.user.role === 'guardian' && req.params.userId) {
      // Verify the child belongs to this guardian
      const User = require('../models/User');
      const child = await User.findById(userId);
      if (!child || child.guardianId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    } else if (req.user.role === 'child' && req.params.userId && req.params.userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const progress = await Progress.find({ userId })
      .populate('lessonId', 'title subject difficulty')
      .populate('userId', 'name')
      .sort({ updatedAt: -1 });

    res.json({ progress });
  } catch (error) {
    console.error('Get user progress error:', error);
    res.status(500).json({ message: 'Server error fetching progress' });
  }
});

// Update lesson progress (start/complete)
router.post('/lesson/:lessonId', auth, async (req, res) => {
  try {
    const { lessonId } = req.params;
    const { status, timeSpent } = req.body;

    let progress = await Progress.findOne({ 
      userId: req.user._id, 
      lessonId 
    });

    if (!progress) {
      progress = new Progress({
        userId: req.user._id,
        lessonId,
        status: 'in-progress'
      });
    }

    if (status) {
      progress.status = status;
      if (status === 'completed') {
        progress.completedAt = new Date();
      }
    }

    if (timeSpent) {
      progress.timeSpent += timeSpent;
    }

    await progress.save();

    res.json({
      message: 'Progress updated successfully',
      progress
    });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ message: 'Server error updating progress' });
  }
});

// Get dashboard data
router.get('/dashboard/:userId?', auth, async (req, res) => {
  try {
    let userId = req.params.userId || req.user._id;

    // Access control
    if (req.user.role === 'guardian' && req.params.userId) {
      const User = require('../models/User');
      const child = await User.findById(userId);
      if (!child || child.guardianId.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    } else if (req.user.role === 'child' && req.params.userId && req.params.userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Get progress summary
    const progressData = await Progress.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          totalLessons: { $sum: 1 },
          completedLessons: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          inProgressLessons: {
            $sum: { $cond: [{ $eq: ['$status', 'in-progress'] }, 1, 0] }
          },
          totalTimeSpent: { $sum: '$timeSpent' },
          totalCorrectAnswers: { $sum: '$correctAnswers' },
          totalQuestions: { $sum: '$totalQuestions' }
        }
      }
    ]);

    // Get recent activities
    const recentActivities = await Activity.find({ userId })
      .populate('lessonId', 'title subject')
      .sort({ createdAt: -1 })
      .limit(10);

    // Get weekly progress
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyProgress = await Activity.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: weekAgo },
          activityType: 'lesson-complete'
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          lessonsCompleted: { $sum: 1 },
          timeSpent: { $sum: '$duration' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const summary = progressData[0] || {
      totalLessons: 0,
      completedLessons: 0,
      inProgressLessons: 0,
      totalTimeSpent: 0,
      totalCorrectAnswers: 0,
      totalQuestions: 0
    };

    res.json({
      summary,
      recentActivities,
      weeklyProgress
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
});

module.exports = router;
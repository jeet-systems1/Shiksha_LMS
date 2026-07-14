const express = require('express');
const mongoose = require('mongoose');
const Activity = require('../models/Activity');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Log activity
router.post('/', auth, async (req, res) => {
  try {
    const { lessonId, activityType, startTime, endTime, data } = req.body;

    const activity = new Activity({
      userId: req.user._id,
      lessonId,
      activityType,
      startTime: new Date(startTime),
      endTime: endTime ? new Date(endTime) : null,
      data: data || {}
    });

    await activity.save();

    res.status(201).json({
      message: 'Activity logged successfully',
      activity
    });
  } catch (error) {
    console.error('Log activity error:', error);
    res.status(500).json({ message: 'Server error logging activity' });
  }
});

// Get activities for user
router.get('/user/:userId?', auth, async (req, res) => {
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

    const { page = 1, limit = 20, activityType } = req.query;
    const filter = { userId };

    if (activityType) {
      filter.activityType = activityType;
    }

    const activities = await Activity.find(filter)
      .populate('lessonId', 'title subject')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Activity.countDocuments(filter);

    res.json({
      activities,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ message: 'Server error fetching activities' });
  }
});

// Get time analytics
router.get('/analytics/:userId?', auth, async (req, res) => {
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

    const { period = '7d' } = req.query;
    let startDate = new Date();

    switch (period) {
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    // Daily time spent
    const dailyTime = await Activity.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startDate },
          duration: { $gt: 0 }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          totalTime: { $sum: '$duration' },
          activities: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Subject-wise time
    const subjectTime = await Activity.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startDate },
          duration: { $gt: 0 }
        }
      },
      {
        $lookup: {
          from: 'lessons',
          localField: 'lessonId',
          foreignField: '_id',
          as: 'lesson'
        }
      },
      { $unwind: '$lesson' },
      {
        $group: {
          _id: '$lesson.subject',
          totalTime: { $sum: '$duration' },
          lessonsCompleted: { $sum: 1 }
        }
      },
      { $sort: { totalTime: -1 } }
    ]);

    res.json({
      dailyTime,
      subjectTime
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error fetching analytics' });
  }
});

module.exports = router;
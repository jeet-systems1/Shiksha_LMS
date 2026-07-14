const express = require('express');
const User = require('../models/User');
const { auth, guardianAuth } = require('../middleware/auth');

const router = express.Router();

// Get all guardians (for child registration - public but limited info)
router.get('/guardians', async (req, res) => {
  try {
    const guardians = await User.find({ role: 'guardian', isActive: true })
      .select('name guardianCode') // Only expose name and code, NOT email
      .sort({ name: 1 });

    res.json({ guardians });
  } catch (error) {
    console.error('Get guardians error:', error);
    res.status(500).json({ message: 'Server error fetching guardians' });
  }
});

// Get children (Guardian only)
router.get('/children', guardianAuth, async (req, res) => {
  try {
    const children = await User.find({ guardianId: req.user._id })
      .select('-password')
      .sort({ name: 1 });

    res.json({ children });
  } catch (error) {
    console.error('Get children error:', error);
    res.status(500).json({ message: 'Server error fetching children' });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, dailyGoal, avatar } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (dailyGoal !== undefined) user.dailyGoal = dailyGoal;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
});

// Deactivate child account (Guardian only)
router.put('/children/:childId/deactivate', guardianAuth, async (req, res) => {
  try {
    const { childId } = req.params;
    
    const child = await User.findOne({ 
      _id: childId, 
      guardianId: req.user._id 
    });

    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }

    child.isActive = false;
    await child.save();

    res.json({ message: 'Child account deactivated successfully' });
  } catch (error) {
    console.error('Deactivate child error:', error);
    res.status(500).json({ message: 'Server error deactivating child account' });
  }
});

// Reactivate child account (Guardian only)
router.put('/children/:childId/activate', guardianAuth, async (req, res) => {
  try {
    const { childId } = req.params;
    
    const child = await User.findOne({ 
      _id: childId, 
      guardianId: req.user._id 
    });

    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }

    child.isActive = true;
    await child.save();

    res.json({ message: 'Child account activated successfully' });
  } catch (error) {
    console.error('Activate child error:', error);
    res.status(500).json({ message: 'Server error activating child account' });
  }
});

module.exports = router;
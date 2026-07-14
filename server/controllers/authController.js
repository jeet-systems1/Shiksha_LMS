const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { sendPasswordResetEmail } = require('../utils/email');

const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, role, guardianId, guardianCode } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    // Create user
    const userData = { name, email, password, role };
    
    // Generate guardian code for new guardians
    if (role === 'guardian') {
      // Generate a unique 6-character code
      const generateCode = () => {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
      };
      
      let code = generateCode();
      let codeExists = await User.findOne({ guardianCode: code });
      
      // Ensure code is unique
      while (codeExists) {
        code = generateCode();
        codeExists = await User.findOne({ guardianCode: code });
      }
      
      userData.guardianCode = code;
    }
    
    // For child registration with guardian code
    if (role === 'child') {
      if (guardianCode) {
        const guardian = await User.findOne({ guardianCode: guardianCode.toUpperCase(), role: 'guardian' });
        if (!guardian) {
          return res.status(400).json({ message: 'Invalid guardian code' });
        }
        userData.guardianId = guardian._id;
      } else if (guardianId) {
        // Support direct guardian ID (for guardian-created accounts)
        const guardian = await User.findById(guardianId);
        if (!guardian || guardian.role !== 'guardian') {
          return res.status(400).json({ message: 'Invalid guardian ID' });
        }
        userData.guardianId = guardianId;
      } else {
        return res.status(400).json({ message: 'Guardian code or ID is required for child accounts' });
      }
    }

    const user = new User(userData);
    await user.save();

    // If child, add to guardian's children array
    if (role === 'child' && userData.guardianId) {
      await User.findByIdAndUpdate(userData.guardianId, {
        $push: { children: user._id }
      });
    }

    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email }).populate('children', 'name email');
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(400).json({ message: 'Account is deactivated' });
    }

    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('children', 'name email')
      .populate('guardianId', 'name email');
    
    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'Email is required' });

    const user = await User.findOne({ email: email.toLowerCase() });

    // Always respond with success to prevent email enumeration
    if (!user) {
      return res.json({ message: 'If that email exists, a reset link has been sent.' });
    }

    // Generate a secure token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;

    // Send real email
    const emailResult = await sendPasswordResetEmail(user.email, user.name, resetUrl);

    if (!emailResult.success) {
      console.error('Failed to send reset email:', emailResult.error);
    }

    // Always log to console for dev convenience
    console.log(`\n🔑 Password reset link for ${email}:\n${resetUrl}\n`);

    res.json({
      message: 'If that email exists, a reset link has been sent.',
      ...(process.env.NODE_ENV === 'development' && { resetUrl })
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Reset link is invalid or has expired.' });
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    const authToken = generateToken(user._id);
    res.json({ message: 'Password reset successfully', token: authToken, user });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  forgotPassword,
  resetPassword
};
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

// @route   GET /api/role-management/check
// @desc    Check current user role and permissions
// @access  Private
router.get('/check', authMiddleware, async (req, res) => {
  try {
    console.log('🔍 Role check for user:', req.user._id);
    
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        userId: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        canSendConnectionRequests: user.role === 'mentee',
        canReceiveConnectionRequests: user.role === 'mentor',
        profileCompleted: {
          basicInfo: !!(user.name && user.email),
          roleSpecific: user.role === 'mentor' ? 
            !!(user.mentorProfile && user.mentorProfile.expertise && user.mentorProfile.expertise.length > 0) :
            !!(user.menteeProfile)
        }
      }
    });

  } catch (error) {
    console.error('Role check error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error during role check',
      error: error.message
    });
  }
});

// @route   PUT /api/role-management/switch
// @desc    Switch user role (for development/testing purposes)
// @access  Private
router.put('/switch', authMiddleware, async (req, res) => {
  try {
    const { newRole } = req.body;
    
    if (!newRole || !['mentor', 'mentee'].includes(newRole)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid role. Must be "mentor" or "mentee"'
      });
    }
    
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }
    
    if (user.role === newRole) {
      return res.status(400).json({
        status: 'error',
        message: `User is already a ${newRole}`
      });
    }
    
    console.log(`🔄 Switching user ${user._id} from ${user.role} to ${newRole}`);
    
    const oldRole = user.role;
    user.role = newRole;
    
    // Initialize role-specific profile if needed
    if (newRole === 'mentor' && !user.mentorProfile) {
      user.mentorProfile = {
        title: '',
        company: '',
        expertise: [],
        languages: ['English'],
        hourlyRate: 0,
        responseTime: '24 hours',
        sessionTypes: ['video'],
        availability: {
          timezone: 'UTC',
          schedule: {}
        }
      };
    } else if (newRole === 'mentee' && !user.menteeProfile) {
      user.menteeProfile = {
        currentLevel: 'beginner',
        learningGoals: [],
        interestedTopics: [],
        preferredLanguages: ['English'],
        availability: {
          timezone: 'UTC',
          preferredTimes: []
        }
      };
    }
    
    await user.save();
    
    res.json({
      status: 'success',
      message: `Role successfully changed from ${oldRole} to ${newRole}`,
      data: {
        userId: user._id,
        name: user.name,
        email: user.email,
        oldRole,
        newRole,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Role switch error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error during role switch',
      error: error.message
    });
  }
});

module.exports = router;

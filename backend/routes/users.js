const express = require('express');
const User = require('../models/User');
const { authMiddleware, requireOwnership } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/users/profile/:id
// @desc    Get user profile by ID
// @access  Public (for mentor profiles), Private (for mentee profiles)
router.get('/profile/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id)
      .select('-password')
      .lean();
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }
    
    // Return public profile for mentors, limited profile for mentees
    let profileData;
    if (user.role === 'mentor') {
      profileData = {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
        bio: user.bio,
        location: user.location,
        role: user.role,
        mentorProfile: user.mentorProfile,
        stats: user.stats,
        socialLinks: user.socialLinks,
        createdAt: user.createdAt
      };
    } else {
      // For mentees, only return basic info unless it's their own profile
      profileData = {
        _id: user._id,
        name: user.name,
        avatar: user.avatar,
        role: user.role
      };
    }
    
    res.json({
      status: 'success',
      data: {
        user: profileData
      }
    });
    
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching user profile'
    });
  }
});

module.exports = router;

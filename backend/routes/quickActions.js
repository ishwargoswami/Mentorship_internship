const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Session = require('../models/Session');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/quick-actions/schedule-session
// @desc    Quick schedule a session with a mentor
// @access  Private
router.post('/schedule-session', [
  authMiddleware,
  body('mentorId')
    .isMongoId()
    .withMessage('Invalid mentor ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { mentorId } = req.body;
    const userId = req.user._id;

    // Validate mentor exists
    const mentor = await User.findOne({
      _id: mentorId,
      role: 'mentor',
      isActive: true
    });

    if (!mentor) {
      return res.status(404).json({
        status: 'error',
        message: 'Mentor not found or inactive'
      });
    }

    // For quick scheduling, find the next available slot
    // In a real app, this would check mentor's actual availability
    const nextAvailableSlot = new Date();
    nextAvailableSlot.setDate(nextAvailableSlot.getDate() + 1); // Tomorrow
    nextAvailableSlot.setHours(14, 0, 0, 0); // 2 PM

    // Get mentor's default session type
    const defaultSessionType = mentor.mentorProfile?.sessionTypes?.[0] || {
      name: 'General Mentoring',
      duration: 60,
      price: mentor.mentorProfile?.hourlyRate || 100
    };

    // Create a quick session
    const quickSession = new Session({
      mentor: mentorId,
      mentee: userId,
      title: `Quick Session with ${mentor.name}`,
      description: 'Quick mentoring session',
      type: 'general-mentoring',
      scheduledAt: nextAvailableSlot,
      duration: defaultSessionType.duration,
      timezone: 'UTC',
      price: defaultSessionType.price,
      status: 'pending',
      menteeNotes: 'Quick session scheduled'
    });

    await quickSession.save();
    await quickSession.populate('mentor mentee', 'name avatar email');

    // Emit real-time notification
    if (req.io) {
      req.io.to(`user-${mentorId}`).emit('session-notification', {
        type: 'new-booking',
        session: quickSession
      });
    }

    // For demo, return a calendar URL
    const sessionUrl = `/calendar?session=${quickSession._id}`;

    res.json({
      status: 'success',
      message: 'Quick session scheduled successfully',
      data: {
        session: quickSession,
        sessionUrl
      }
    });

  } catch (error) {
    console.error('Quick schedule session error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while scheduling quick session'
    });
  }
});

// @route   POST /api/quick-actions/find-mentors
// @desc    Quick find mentors based on interests
// @access  Private
router.post('/find-mentors', [
  authMiddleware,
  body('interests')
    .isArray({ min: 1 })
    .withMessage('At least one interest is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { interests } = req.body;

    // Find mentors with matching expertise
    const mentors = await User.find({
      role: 'mentor',
      isActive: true,
      'mentorProfile.expertise': { 
        $in: interests.map(interest => new RegExp(interest, 'i'))
      }
    })
    .select('name avatar bio location mentorProfile.title mentorProfile.company mentorProfile.expertise mentorProfile.hourlyRate stats')
    .limit(6);

    // Calculate match scores
    const mentorsWithScores = mentors.map(mentor => {
      const mentorExpertise = mentor.mentorProfile?.expertise || [];
      const matchingSkills = mentorExpertise.filter(skill => 
        interests.some(interest => 
          skill.toLowerCase().includes(interest.toLowerCase()) ||
          interest.toLowerCase().includes(skill.toLowerCase())
        )
      );
      
      const matchScore = Math.round((matchingSkills.length / interests.length) * 100);
      
      return {
        ...mentor.toObject(),
        matchScore,
        matchingSkills
      };
    });

    // Sort by match score
    mentorsWithScores.sort((a, b) => b.matchScore - a.matchScore);

    res.json({
      status: 'success',
      message: 'Mentors found successfully',
      data: {
        mentors: mentorsWithScores,
        searchCriteria: interests,
        total: mentorsWithScores.length
      }
    });

  } catch (error) {
    console.error('Quick find mentors error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while finding mentors'
    });
  }
});

// @route   POST /api/quick-actions/set-goal
// @desc    Quick set a learning goal
// @access  Private
router.post('/set-goal', [
  authMiddleware,
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Goal title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('targetDate')
    .optional()
    .isISO8601()
    .withMessage('Target date must be a valid date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, targetDate, priority } = req.body;
    const userId = req.user._id;

    // Set default target date to 3 months from now
    const defaultTargetDate = new Date();
    defaultTargetDate.setMonth(defaultTargetDate.getMonth() + 3);

    const quickGoal = {
      _id: `quick_goal_${Date.now()}`,
      title,
      description: description || `Work towards achieving: ${title}`,
      status: 'in_progress',
      progress: 0,
      priority: priority || 'medium',
      category: 'Quick Goal',
      targetDate: targetDate ? new Date(targetDate) : defaultTargetDate,
      createdAt: new Date(),
      updatedAt: new Date(),
      userId,
      source: 'quick_action'
    };

    // In a real app, you'd save this to database
    // For demo, just return the goal

    res.json({
      status: 'success',
      message: 'Goal set successfully',
      data: {
        goal: quickGoal
      }
    });

  } catch (error) {
    console.error('Quick set goal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while setting goal'
    });
  }
});

// @route   POST /api/quick-actions/send-message
// @desc    Quick send a message to a user
// @access  Private
router.post('/send-message', [
  authMiddleware,
  body('recipientId')
    .isMongoId()
    .withMessage('Invalid recipient ID'),
  body('message')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { recipientId, message } = req.body;
    const userId = req.user._id;

    // Validate recipient exists
    const recipient = await User.findById(recipientId);
    if (!recipient) {
      return res.status(404).json({
        status: 'error',
        message: 'Recipient not found'
      });
    }

    // For quick message, redirect to messaging page with pre-filled message
    const messageUrl = `/messages?user=${recipientId}&message=${encodeURIComponent(message)}`;

    res.json({
      status: 'success',
      message: 'Message prepared successfully',
      data: {
        messageUrl,
        recipient: {
          _id: recipient._id,
          name: recipient.name,
          avatar: recipient.avatar
        }
      }
    });

  } catch (error) {
    console.error('Quick send message error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while preparing message'
    });
  }
});

// @route   GET /api/quick-actions/suggestions
// @desc    Get quick action suggestions based on user activity
// @access  Private
router.get('/suggestions', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    
    let suggestions = [];

    if (userRole === 'mentee') {
      // Get mentee-specific suggestions
      
      // Check if user has recent sessions
      const recentSessions = await Session.countDocuments({
        mentee: userId,
        scheduledAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
      });

      if (recentSessions === 0) {
        suggestions.push({
          id: 'book_session',
          title: 'Book Your Next Session',
          description: 'Find a mentor and schedule your next learning session',
          action: 'navigate',
          actionUrl: '/mentors',
          priority: 'high',
          icon: 'calendar'
        });
      }

      // Check if user has set goals
      const userGoals = req.user.menteeProfile?.goals?.length || 0;
      if (userGoals < 3) {
        suggestions.push({
          id: 'set_goals',
          title: 'Set Learning Goals',
          description: 'Define what you want to achieve in your learning journey',
          action: 'modal',
          actionUrl: 'set-goal',
          priority: 'medium',
          icon: 'target'
        });
      }

      // Check unread messages
      const unreadMessages = await Message.countDocuments({
        recipient: userId,
        status: { $ne: 'read' }
      });

      if (unreadMessages > 0) {
        suggestions.push({
          id: 'check_messages',
          title: `You have ${unreadMessages} unread message${unreadMessages > 1 ? 's' : ''}`,
          description: 'Check your latest messages from mentors',
          action: 'navigate',
          actionUrl: '/messages',
          priority: 'high',
          icon: 'message'
        });
      }

    } else if (userRole === 'mentor') {
      // Get mentor-specific suggestions
      
      // Check pending sessions
      const pendingSessions = await Session.countDocuments({
        mentor: userId,
        status: 'pending'
      });

      if (pendingSessions > 0) {
        suggestions.push({
          id: 'review_sessions',
          title: `${pendingSessions} session request${pendingSessions > 1 ? 's' : ''} pending`,
          description: 'Review and confirm session requests from mentees',
          action: 'navigate',
          actionUrl: '/mentor-dashboard?tab=sessions',
          priority: 'high',
          icon: 'calendar'
        });
      }

      // Check if mentor should update availability
      const lastUpdate = req.user.updatedAt;
      const weeksSinceUpdate = Math.floor((Date.now() - new Date(lastUpdate)) / (7 * 24 * 60 * 60 * 1000));
      
      if (weeksSinceUpdate > 2) {
        suggestions.push({
          id: 'update_availability',
          title: 'Update Your Availability',
          description: 'Keep your calendar up to date for better bookings',
          action: 'navigate',
          actionUrl: '/profile',
          priority: 'medium',
          icon: 'clock'
        });
      }
    }

    // Common suggestions
    if (suggestions.length === 0) {
      suggestions.push({
        id: 'explore_platform',
        title: 'Explore Platform Features',
        description: 'Discover all the tools available to enhance your experience',
        action: 'navigate',
        actionUrl: userRole === 'mentor' ? '/mentor-dashboard' : '/mentee-dashboard',
        priority: 'low',
        icon: 'compass'
      });
    }

    res.json({
      status: 'success',
      data: {
        suggestions: suggestions.slice(0, 3), // Limit to top 3 suggestions
        total: suggestions.length
      }
    });

  } catch (error) {
    console.error('Get quick action suggestions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching suggestions'
    });
  }
});

module.exports = router;

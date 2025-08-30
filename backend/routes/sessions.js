const express = require('express');
const { body, validationResult } = require('express-validator');
const Session = require('../models/Session');
const User = require('../models/User');
const { authMiddleware, requireSessionParticipant } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/sessions
// @desc    Create a new session booking
// @access  Private
router.post('/', [
  authMiddleware,
  
  body('mentorId')
    .isMongoId()
    .withMessage('Invalid mentor ID'),
  
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('Title must be between 5 and 100 characters'),
  
  body('type')
    .isIn(['career-strategy', 'interview-prep', 'code-review', 'general-mentoring', 'technical-guidance'])
    .withMessage('Invalid session type'),
  
  body('scheduledAt')
    .isISO8601()
    .withMessage('Invalid date format'),
  
  body('duration')
    .isInt({ min: 15, max: 240 })
    .withMessage('Duration must be between 15 and 240 minutes'),
  
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
    
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const {
      mentorId,
      title,
      description,
      type,
      scheduledAt,
      duration,
      timezone,
      price,
      menteeNotes
    } = req.body;

    // Validate that user is a mentee
    if (req.user.role !== 'mentee') {
      return res.status(403).json({
        status: 'error',
        message: 'Only mentees can book sessions'
      });
    }

    // Validate mentor exists and is active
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

    // Validate scheduling time (must be in future)
    const sessionDate = new Date(scheduledAt);
    if (sessionDate <= new Date()) {
      return res.status(400).json({
        status: 'error',
        message: 'Session must be scheduled for a future date'
      });
    }

    // Check for scheduling conflicts
    const conflictingSession = await Session.findOne({
      mentor: mentorId,
      scheduledAt: {
        $gte: new Date(sessionDate.getTime() - (duration * 60 * 1000)),
        $lte: new Date(sessionDate.getTime() + (duration * 60 * 1000))
      },
      status: { $in: ['pending', 'confirmed'] }
    });

    if (conflictingSession) {
      return res.status(409).json({
        status: 'error',
        message: 'Mentor is not available at the selected time'
      });
    }

    // Create session
    const session = new Session({
      mentor: mentorId,
      mentee: req.user._id,
      title,
      description,
      type,
      scheduledAt: sessionDate,
      duration,
      timezone: timezone || 'UTC',
      price,
      menteeNotes,
      status: 'pending'
    });

    await session.save();

    // Populate session data
    await session.populate('mentor mentee', 'name avatar email');

    // Emit real-time notification
    if (req.io) {
      req.io.to(`user-${mentorId}`).emit('session-notification', {
        type: 'new-booking',
        session: session
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Session booking created successfully',
      data: {
        session
      }
    });

  } catch (error) {
    console.error('Create session error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while creating session'
    });
  }
});

// @route   GET /api/sessions
// @desc    Get user's sessions
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const {
      status,
      page = 1,
      limit = 10,
      startDate,
      endDate,
      type
    } = req.query;

    const userRole = req.user.role;
    const query = {
      [userRole]: req.user._id
    };

    // Add filters
    if (status) {
      query.status = status;
    }

    if (type) {
      query.type = type;
    }

    if (startDate || endDate) {
      query.scheduledAt = {};
      if (startDate) query.scheduledAt.$gte = new Date(startDate);
      if (endDate) query.scheduledAt.$lte = new Date(endDate);
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Execute query
    const [sessions, totalCount] = await Promise.all([
      Session.find(query)
        .populate('mentor mentee', 'name avatar title company')
        .sort({ scheduledAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Session.countDocuments(query)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / parseInt(limit));

    res.json({
      status: 'success',
      data: {
        sessions,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalCount,
          hasNextPage: parseInt(page) < totalPages,
          hasPrevPage: parseInt(page) > 1,
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get sessions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching sessions'
    });
  }
});

// @route   GET /api/sessions/:id
// @desc    Get single session
// @access  Private
router.get('/:id', authMiddleware, requireSessionParticipant, async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('mentor mentee', 'name avatar email title company');

    res.json({
      status: 'success',
      data: {
        session
      }
    });

  } catch (error) {
    console.error('Get session error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching session'
    });
  }
});

// @route   PUT /api/sessions/:id/status
// @desc    Update session status
// @access  Private
router.put('/:id/status', [
  authMiddleware,
  requireSessionParticipant,
  
  body('status')
    .isIn(['confirmed', 'cancelled', 'in-progress', 'completed'])
    .withMessage('Invalid status'),
    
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

    const { status, reason } = req.body;
    const session = req.session; // From middleware

    // Business logic for status transitions
    if (status === 'confirmed' && req.userRole !== 'mentor') {
      return res.status(403).json({
        status: 'error',
        message: 'Only mentors can confirm sessions'
      });
    }

    if (status === 'cancelled') {
      if (reason) {
        session.cancellationReason = reason;
      }
    }

    await session.updateStatus(status, req.user._id);

    // Emit real-time notification
    if (req.io) {
      const otherParticipantId = req.userRole === 'mentor' ? session.mentee : session.mentor;
      req.io.to(`user-${otherParticipantId}`).emit('session-notification', {
        type: 'status-update',
        session: session,
        status: status
      });
    }

    res.json({
      status: 'success',
      message: `Session ${status} successfully`,
      data: {
        session
      }
    });

  } catch (error) {
    console.error('Update session status error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while updating session status'
    });
  }
});

module.exports = router;

const express = require('express');
const { body, validationResult, param, query } = require('express-validator');
const Rating = require('../models/Rating');
const Session = require('../models/Session');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/ratings
// @desc    Submit a rating for a session
// @access  Private
router.post('/', [
  authMiddleware,
  
  body('sessionId')
    .isMongoId()
    .withMessage('Invalid session ID'),
  
  body('targetUserId')
    .isMongoId()
    .withMessage('Invalid target user ID'),
    
  body('overallRating')
    .isFloat({ min: 1, max: 5 })
    .withMessage('Overall rating must be between 1 and 5'),
    
  body('raterRole')
    .isIn(['mentor', 'mentee'])
    .withMessage('Invalid rater role'),
    
  body('review')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Review cannot exceed 500 characters'),
    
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

    const { sessionId, targetUserId, overallRating, categoryRatings, review, raterRole } = req.body;
    const raterId = req.user._id;

    console.log('📊 Rating submission:', {
      sessionId,
      targetUserId,
      overallRating,
      raterRole,
      raterId: raterId.toString()
    });

    // Verify user can rate this session
    const ratingCheck = await Rating.canUserRate(raterId, sessionId);
    if (!ratingCheck.canRate) {
      return res.status(400).json({
        status: 'error',
        message: ratingCheck.reason
      });
    }

    // Get session details
    const session = await Session.findById(sessionId).populate('mentor mentee');
    if (!session) {
      return res.status(404).json({
        status: 'error',
        message: 'Session not found'
      });
    }

    // Verify target user is the other participant
    const otherParticipant = session.mentor._id.toString() === raterId.toString() 
      ? session.mentee 
      : session.mentor;

    if (otherParticipant._id.toString() !== targetUserId) {
      return res.status(400).json({
        status: 'error',
        message: 'Can only rate the other session participant'
      });
    }

    // Create rating
    const newRating = new Rating({
      session: sessionId,
      rater: raterId,
      raterRole,
      target: targetUserId,
      overallRating,
      categoryRatings: categoryRatings || {},
      review: review?.trim()
    });

    await newRating.save();

    // Populate rating for response
    await newRating.populate([
      { path: 'rater', select: 'name avatar role' },
      { path: 'target', select: 'name avatar role' },
      { path: 'session', select: 'title scheduledAt duration' }
    ]);

    console.log('✅ Rating submitted successfully:', newRating._id);

    res.status(201).json({
      status: 'success',
      message: 'Rating submitted successfully',
      data: {
        rating: {
          _id: newRating._id,
          overallRating: newRating.overallRating,
          review: newRating.review,
          categoryRatings: newRating.categoryRatings,
          rater: {
            _id: newRating.rater._id,
            name: newRating.rater.name,
            avatar: newRating.rater.avatar,
            role: newRating.rater.role
          },
          target: {
            _id: newRating.target._id,
            name: newRating.target.name,
            avatar: newRating.target.avatar,
            role: newRating.target.role
          },
          session: {
            _id: newRating.session._id,
            title: newRating.session.title,
            scheduledAt: newRating.session.scheduledAt
          },
          createdAt: newRating.createdAt
        }
      }
    });

  } catch (error) {
    console.error('❌ Rating submission error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to submit rating'
    });
  }
});

// @route   GET /api/users/:userId/ratings
// @desc    Get ratings for a user
// @access  Public
router.get('/users/:userId/ratings', [
  param('userId').isMongoId().withMessage('Invalid user ID'),
  query('role').optional().isIn(['mentor', 'mentee']).withMessage('Invalid role'),
  query('page').optional().isInt({ min: 1 }).withMessage('Invalid page number'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Invalid limit')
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

    const { userId } = req.params;
    const { role, page = 1, limit = 10 } = req.query;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    const targetRole = role || user.role;

    // Get rating statistics
    const stats = await Rating.getUserStats(userId, targetRole);

    // Get ratings with pagination
    const ratings = await Rating.find({
      target: userId,
      targetRole: targetRole,
      isHidden: false
    })
    .populate('rater', 'name avatar role')
    .populate('session', 'title scheduledAt duration')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

    res.json({
      status: 'success',
      data: {
        ratings: ratings.map(rating => ({
          _id: rating._id,
          overallRating: rating.overallRating,
          review: rating.review,
          categoryRatings: rating.categoryRatings,
          rater: {
            _id: rating.rater._id,
            name: rating.rater.name,
            avatar: rating.rater.avatar,
            role: rating.rater.role
          },
          session: {
            _id: rating.session._id,
            title: rating.session.title,
            scheduledAt: rating.session.scheduledAt
          },
          createdAt: rating.createdAt
        })),
        stats,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(stats.totalRatings / limit),
          hasNext: page * limit < stats.totalRatings,
          hasPrev: page > 1
        }
      }
    });

  } catch (error) {
    console.error('❌ Error fetching ratings:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch ratings'
    });
  }
});

// @route   GET /api/sessions/:sessionId/rating
// @desc    Get rating for a specific session
// @access  Private
router.get('/sessions/:sessionId/rating', [
  authMiddleware,
  param('sessionId').isMongoId().withMessage('Invalid session ID')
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

    const { sessionId } = req.params;
    const userId = req.user._id;

    // Check if session exists and user is participant
    const session = await Session.findById(sessionId);
    if (!session) {
      return res.status(404).json({
        status: 'error',
        message: 'Session not found'
      });
    }

    const isParticipant = session.mentor.toString() === userId.toString() || 
                         session.mentee.toString() === userId.toString();
    
    if (!isParticipant) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to view this session rating'
      });
    }

    // Get rating by current user for this session
    const rating = await Rating.findOne({
      session: sessionId,
      rater: userId
    }).populate('target', 'name avatar role');

    res.json({
      status: 'success',
      data: {
        rating: rating ? {
          _id: rating._id,
          overallRating: rating.overallRating,
          review: rating.review,
          categoryRatings: rating.categoryRatings,
          target: {
            _id: rating.target._id,
            name: rating.target.name,
            avatar: rating.target.avatar,
            role: rating.target.role
          },
          createdAt: rating.createdAt
        } : null
      }
    });

  } catch (error) {
    console.error('❌ Error fetching session rating:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch session rating'
    });
  }
});

// @route   GET /api/ratings/stats
// @desc    Get overall rating statistics
// @access  Public
router.get('/stats', async (req, res) => {
  try {
    const stats = await Rating.aggregate([
      {
        $group: {
          _id: null,
          totalRatings: { $sum: 1 },
          averageRating: { $avg: '$overallRating' },
          mentorRatings: {
            $sum: { $cond: [{ $eq: ['$targetRole', 'mentor'] }, 1, 0] }
          },
          menteeRatings: {
            $sum: { $cond: [{ $eq: ['$targetRole', 'mentee'] }, 1, 0] }
          }
        }
      }
    ]);

    const result = stats.length > 0 ? stats[0] : {
      totalRatings: 0,
      averageRating: 0,
      mentorRatings: 0,
      menteeRatings: 0
    };

    res.json({
      status: 'success',
      data: {
        totalRatings: result.totalRatings,
        averageRating: Math.round(result.averageRating * 10) / 10,
        mentorRatings: result.mentorRatings,
        menteeRatings: result.menteeRatings
      }
    });

  } catch (error) {
    console.error('❌ Error fetching rating stats:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch rating statistics'
    });
  }
});

module.exports = router;


const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/goals
// @desc    Get user's goals
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Get goals from user profile based on role
    let goals = [];
    
    if (user.role === 'mentee' && user.menteeProfile?.goals) {
      goals = user.menteeProfile.goals.map((goal, index) => ({
        _id: `goal_${index}`,
        title: goal,
        description: `Work towards achieving: ${goal}`,
        status: 'in_progress',
        progress: Math.floor(Math.random() * 80) + 10, // Random progress for demo
        priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)],
        category: 'Learning',
        targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }));
    } else if (user.role === 'mentor') {
      // Create default mentor goals
      goals = [
        {
          _id: 'mentor_goal_1',
          title: 'Help 10 mentees achieve their goals',
          description: 'Support mentees in reaching their career objectives',
          status: 'in_progress',
          progress: 70,
          priority: 'high',
          category: 'Mentoring',
          targetDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        },
        {
          _id: 'mentor_goal_2',
          title: 'Maintain 4.8+ rating',
          description: 'Continue providing excellent mentoring service',
          status: 'in_progress',
          progress: 90,
          priority: 'medium',
          category: 'Quality',
          targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          createdAt: user.createdAt,
          updatedAt: user.updatedAt
        }
      ];
    }

    res.json({
      status: 'success',
      data: {
        goals,
        total: goals.length
      }
    });

  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching goals'
    });
  }
});

// @route   POST /api/goals
// @desc    Create a new goal
// @access  Private
router.post('/', [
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
  body('priority')
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('targetDate')
    .isISO8601()
    .withMessage('Target date must be a valid date'),
  body('category')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Category cannot exceed 50 characters')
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

    const { title, description, priority, targetDate, category, milestones } = req.body;
    const userId = req.user._id;

    // For demo purposes, we'll just return the created goal
    // In a real app, you'd save this to a goals collection
    const newGoal = {
      _id: `goal_${Date.now()}`,
      title,
      description: description || `Work towards: ${title}`,
      status: 'in_progress',
      progress: 0,
      priority,
      category: category || 'General',
      targetDate: new Date(targetDate),
      milestones: milestones || [],
      createdAt: new Date(),
      updatedAt: new Date(),
      userId
    };

    res.status(201).json({
      status: 'success',
      message: 'Goal created successfully',
      data: {
        goal: newGoal
      }
    });

  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while creating goal'
    });
  }
});

// @route   PUT /api/goals/:id
// @desc    Update a goal
// @access  Private
router.put('/:id', [
  authMiddleware,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Goal title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('status')
    .optional()
    .isIn(['pending', 'in_progress', 'completed', 'paused'])
    .withMessage('Status must be pending, in_progress, completed, or paused'),
  body('progress')
    .optional()
    .isInt({ min: 0, max: 100 })
    .withMessage('Progress must be between 0 and 100')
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

    const goalId = req.params.id;
    const updates = req.body;

    // For demo purposes, return updated goal
    // In a real app, you'd update the goal in database
    const updatedGoal = {
      _id: goalId,
      ...updates,
      updatedAt: new Date()
    };

    res.json({
      status: 'success',
      message: 'Goal updated successfully',
      data: {
        goal: updatedGoal
      }
    });

  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while updating goal'
    });
  }
});

// @route   PUT /api/goals/:id/progress
// @desc    Update goal progress
// @access  Private
router.put('/:id/progress', [
  authMiddleware,
  body('progress')
    .isInt({ min: 0, max: 100 })
    .withMessage('Progress must be between 0 and 100')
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

    const goalId = req.params.id;
    const { progress } = req.body;

    // For demo purposes, return updated goal
    const updatedGoal = {
      _id: goalId,
      progress,
      status: progress >= 100 ? 'completed' : 'in_progress',
      updatedAt: new Date()
    };

    res.json({
      status: 'success',
      message: 'Goal progress updated successfully',
      data: {
        goal: updatedGoal
      }
    });

  } catch (error) {
    console.error('Update goal progress error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while updating goal progress'
    });
  }
});

// @route   DELETE /api/goals/:id
// @desc    Delete a goal
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const goalId = req.params.id;

    // For demo purposes, just return success
    // In a real app, you'd delete from database
    res.json({
      status: 'success',
      message: 'Goal deleted successfully'
    });

  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while deleting goal'
    });
  }
});

module.exports = router;

const express = require('express');
const User = require('../models/User');
const Session = require('../models/Session');
const Message = require('../models/Message');
const { authMiddleware, requireMentor } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/mentor/dashboard/stats
// @desc    Get mentor-specific dashboard statistics
// @access  Private (Mentor only)
router.get('/dashboard/stats', [authMiddleware, requireMentor], async (req, res) => {
  try {
    const mentorId = req.user._id;
    
    // Get session statistics
    const sessionStats = await Session.aggregate([
      {
        $match: { mentor: mentorId }
      },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          completedSessions: { 
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          pendingSessions: { 
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          confirmedSessions: { 
            $sum: { $cond: [{ $eq: ['$status', 'confirmed'] }, 1, 0] }
          },
          totalEarnings: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$status', 'completed'] }, { $eq: ['$paymentStatus', 'paid'] }] },
                '$price',
                0
              ]
            }
          },
          thisMonthEarnings: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $eq: ['$status', 'completed'] },
                    { $eq: ['$paymentStatus', 'paid'] },
                    { $gte: ['$scheduledAt', new Date(new Date().getFullYear(), new Date().getMonth(), 1)] }
                  ]
                },
                '$price',
                0
              ]
            }
          },
          averageSessionDuration: { $avg: '$duration' }
        }
      }
    ]);

    // Get upcoming sessions count
    const upcomingSessions = await Session.countDocuments({
      mentor: mentorId,
      scheduledAt: { $gte: new Date() },
      status: { $in: ['pending', 'confirmed'] }
    });

    // Get unique mentees count
    const uniqueMentees = await Session.distinct('mentee', { 
      mentor: mentorId, 
      status: { $in: ['completed', 'confirmed', 'in-progress'] }
    });

    // Get unread messages count
    const unreadMessages = await Message.countDocuments({
      recipient: mentorId,
      status: { $ne: 'read' }
    });

    const stats = sessionStats[0] || {};
    const completionRate = stats.totalSessions ? 
      Math.round((stats.completedSessions / stats.totalSessions) * 100) : 0;

    res.json({
      status: 'success',
      data: {
        stats: {
          totalSessions: stats.totalSessions || 0,
          completedSessions: stats.completedSessions || 0,
          pendingSessions: stats.pendingSessions || 0,
          confirmedSessions: stats.confirmedSessions || 0,
          upcomingSessions,
          totalMentees: uniqueMentees.length,
          totalEarnings: stats.totalEarnings || 0,
          thisMonthEarnings: stats.thisMonthEarnings || 0,
          averageRating: req.user.stats?.rating?.average || 0,
          totalReviews: req.user.stats?.rating?.count || 0,
          unreadMessages,
          completionRate,
          responseRate: 95 // This would be calculated based on response times
        }
      }
    });

  } catch (error) {
    console.error('Mentor dashboard stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching mentor dashboard statistics'
    });
  }
});

// @route   GET /api/mentor/sessions
// @desc    Get mentor's sessions with filtering
// @access  Private (Mentor only)
router.get('/sessions', [authMiddleware, requireMentor], async (req, res) => {
  try {
    const mentorId = req.user._id;
    const { status = 'all', page = 1, limit = 10, sortBy = 'scheduledAt', order = 'desc' } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Build filter
    let filter = { mentor: mentorId };
    if (status !== 'all') {
      if (status === 'upcoming') {
        filter.scheduledAt = { $gte: new Date() };
        filter.status = { $in: ['pending', 'confirmed'] };
      } else {
        filter.status = status;
      }
    }

    // Get sessions
    const sessions = await Session.find(filter)
      .populate('mentee', 'name avatar email menteeProfile')
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(parseInt(limit));

    const totalSessions = await Session.countDocuments(filter);

    res.json({
      status: 'success',
      data: {
        sessions,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalSessions / parseInt(limit)),
          totalCount: totalSessions,
          hasNextPage: skip + sessions.length < totalSessions,
          hasPrevPage: parseInt(page) > 1,
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get mentor sessions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching sessions'
    });
  }
});

// @route   GET /api/mentor/mentees
// @desc    Get mentor's mentees with statistics
// @access  Private (Mentor only)
router.get('/mentees', [authMiddleware, requireMentor], async (req, res) => {
  try {
    const mentorId = req.user._id;
    const { status = 'active', page = 1, limit = 10 } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Get mentees with session statistics
    const menteeStats = await Session.aggregate([
      {
        $match: { 
          mentor: mentorId,
          status: { $in: ['completed', 'confirmed', 'in-progress'] }
        }
      },
      {
        $group: {
          _id: '$mentee',
          totalSessions: { $sum: 1 },
          completedSessions: { 
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          totalSpent: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ['$status', 'completed'] }, { $eq: ['$paymentStatus', 'paid'] }] },
                '$price',
                0
              ]
            }
          },
          lastSessionDate: { $max: '$scheduledAt' },
          nextSessionDate: {
            $min: {
              $cond: [
                { $gte: ['$scheduledAt', new Date()] },
                '$scheduledAt',
                null
              ]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'mentee'
        }
      },
      {
        $unwind: '$mentee'
      },
      {
        $project: {
          mentee: {
            _id: '$mentee._id',
            name: '$mentee.name',
            email: '$mentee.email',
            avatar: '$mentee.avatar',
            menteeProfile: '$mentee.menteeProfile'
          },
          totalSessions: 1,
          completedSessions: 1,
          totalSpent: 1,
          lastSessionDate: 1,
          nextSessionDate: 1,
          status: {
            $cond: [
              { $gte: ['$lastSessionDate', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)] },
              'active',
              'inactive'
            ]
          }
        }
      },
      {
        $match: status !== 'all' ? { status } : {}
      },
      {
        $sort: { lastSessionDate: -1 }
      },
      {
        $skip: skip
      },
      {
        $limit: parseInt(limit)
      }
    ]);

    const totalCount = await Session.aggregate([
      {
        $match: { 
          mentor: mentorId,
          status: { $in: ['completed', 'confirmed', 'in-progress'] }
        }
      },
      {
        $group: {
          _id: '$mentee'
        }
      },
      {
        $count: 'total'
      }
    ]);

    const total = totalCount[0]?.total || 0;

    res.json({
      status: 'success',
      data: {
        mentees: menteeStats,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / parseInt(limit)),
          totalCount: total,
          hasNextPage: skip + menteeStats.length < total,
          hasPrevPage: parseInt(page) > 1,
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get mentor mentees error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching mentees'
    });
  }
});

// @route   GET /api/mentor/notifications
// @desc    Get mentor's notifications
// @access  Private (Mentor only)
router.get('/notifications', [authMiddleware, requireMentor], async (req, res) => {
  try {
    const mentorId = req.user._id;
    const { page = 1, limit = 20, unreadOnly = false } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // For now, generate notifications based on recent sessions and messages
    // In a real app, you'd have a notifications collection
    const recentSessions = await Session.find({
      mentor: mentorId,
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    })
    .populate('mentee', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(10);

    const recentMessages = await Message.find({
      recipient: mentorId,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    })
    .populate('sender', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(10);

    let notifications = [];

    // Create notifications from sessions
    recentSessions.forEach(session => {
      let title, message, type;
      switch (session.status) {
        case 'pending':
          title = 'New Session Request';
          message = `${session.mentee.name} has requested a session`;
          type = 'session_request';
          break;
        case 'confirmed':
          title = 'Session Confirmed';
          message = `Your session with ${session.mentee.name} is confirmed`;
          type = 'session_confirmed';
          break;
        case 'completed':
          title = 'Session Completed';
          message = `Session with ${session.mentee.name} completed`;
          type = 'session_completed';
          break;
        default:
          title = 'Session Update';
          message = `Session with ${session.mentee.name} updated`;
          type = 'session_update';
      }

      notifications.push({
        _id: `session_${session._id}`,
        title,
        message,
        type,
        relatedUser: {
          name: session.mentee.name,
          avatar: session.mentee.avatar
        },
        isRead: Math.random() > 0.3, // Random for demo
        createdAt: session.createdAt,
        actionUrl: `/mentor-dashboard?tab=sessions&session=${session._id}`
      });
    });

    // Create notifications from messages
    recentMessages.forEach(message => {
      notifications.push({
        _id: `message_${message._id}`,
        title: 'New Message',
        message: `${message.sender.name} sent you a message`,
        type: 'new_message',
        relatedUser: {
          name: message.sender.name,
          avatar: message.sender.avatar
        },
        isRead: message.status === 'read',
        createdAt: message.createdAt,
        actionUrl: `/messages?user=${message.sender._id}`
      });
    });

    // Sort by creation date
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Filter unread if requested
    if (unreadOnly === 'true') {
      notifications = notifications.filter(n => !n.isRead);
    }

    // Paginate
    const paginatedNotifications = notifications.slice(skip, skip + parseInt(limit));
    const unreadCount = notifications.filter(n => !n.isRead).length;

    res.json({
      status: 'success',
      data: {
        notifications: paginatedNotifications,
        total: notifications.length,
        unreadCount,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(notifications.length / parseInt(limit)),
          totalCount: notifications.length,
          hasNextPage: skip + paginatedNotifications.length < notifications.length,
          hasPrevPage: parseInt(page) > 1,
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get mentor notifications error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching notifications'
    });
  }
});

// @route   GET /api/mentor/earnings
// @desc    Get mentor's earnings data
// @access  Private (Mentor only)
router.get('/earnings', [authMiddleware, requireMentor], async (req, res) => {
  try {
    const mentorId = req.user._id;
    const { period = 'month' } = req.query;
    
    let startDate, groupBy;
    
    switch (period) {
      case 'week':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$scheduledAt" } };
        break;
      case 'quarter':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%U", date: "$scheduledAt" } };
        break;
      case 'year':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m", date: "$scheduledAt" } };
        break;
      default: // month
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        groupBy = { $dateToString: { format: "%Y-%m-%d", date: "$scheduledAt" } };
    }

    const earningsData = await Session.aggregate([
      {
        $match: {
          mentor: mentorId,
          status: 'completed',
          paymentStatus: 'paid',
          scheduledAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: groupBy,
          earnings: { $sum: '$price' },
          sessionCount: { $sum: 1 },
          avgSessionValue: { $avg: '$price' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    // Get total earnings
    const totalEarnings = await Session.aggregate([
      {
        $match: {
          mentor: mentorId,
          status: 'completed',
          paymentStatus: 'paid'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$price' },
          totalSessions: { $sum: 1 }
        }
      }
    ]);

    const totals = totalEarnings[0] || { total: 0, totalSessions: 0 };

    res.json({
      status: 'success',
      data: {
        earnings: earningsData,
        summary: {
          totalEarnings: totals.total,
          totalSessions: totals.totalSessions,
          averagePerSession: totals.totalSessions ? totals.total / totals.totalSessions : 0,
          period
        }
      }
    });

  } catch (error) {
    console.error('Get mentor earnings error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching earnings data'
    });
  }
});

// @route   GET /api/mentor/analytics
// @desc    Get mentor's analytics data
// @access  Private (Mentor only)
router.get('/analytics', [authMiddleware, requireMentor], async (req, res) => {
  try {
    const mentorId = req.user._id;
    const { period = 'month' } = req.query;
    
    let startDate;
    switch (period) {
      case 'week':
        startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'quarter':
        startDate = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
        break;
      case 'year':
        startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
        break;
      default: // month
        startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    }

    // Session analytics
    const sessionAnalytics = await Session.aggregate([
      {
        $match: {
          mentor: mentorId,
          scheduledAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // Popular session types
    const sessionTypes = await Session.aggregate([
      {
        $match: {
          mentor: mentorId,
          status: 'completed',
          scheduledAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalEarnings: { $sum: '$price' }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    // Response time analytics (simplified)
    const avgResponseTime = await Message.aggregate([
      {
        $match: {
          recipient: mentorId,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: null,
          avgResponseTime: { $avg: 2.5 } // Placeholder - would calculate actual response times
        }
      }
    ]);

    res.json({
      status: 'success',
      data: {
        sessionAnalytics,
        sessionTypes,
        responseMetrics: {
          averageResponseTime: avgResponseTime[0]?.avgResponseTime || 2.5,
          responseRate: 95 // Placeholder
        },
        period
      }
    });

  } catch (error) {
    console.error('Get mentor analytics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching analytics data'
    });
  }
});

module.exports = router;

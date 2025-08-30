const express = require('express');
const User = require('../models/User');
const Session = require('../models/Session');
const Message = require('../models/Message');
const { authMiddleware, requireMentor, requireMentee } = require('../middleware/auth');

const router = express.Router();

// Helper function to calculate learning streak
async function calculateLearningStreak(userId) {
  try {
    const sessions = await Session.find({
      mentee: userId,
      status: 'completed'
    }).sort({ scheduledAt: -1 }).limit(30);

    if (sessions.length === 0) return 0;

    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    for (let session of sessions) {
      const sessionDate = new Date(session.scheduledAt);
      sessionDate.setHours(0, 0, 0, 0);
      
      const daysDiff = Math.floor((currentDate - sessionDate) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === streak) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else if (daysDiff > streak) {
        break;
      }
    }

    return streak;
  } catch (error) {
    console.error('Error calculating learning streak:', error);
    return 0;
  }
}

// Helper function to calculate goals achieved
async function calculateGoalsAchieved(userId) {
  try {
    const user = await User.findById(userId);
    if (!user || !user.menteeProfile || !user.menteeProfile.goals) return 0;
    
    const totalGoals = user.menteeProfile.goals.length;
    const completedSessions = await Session.countDocuments({
      mentee: userId,
      status: 'completed'
    });
    
    // Simple heuristic: every 5 sessions = 1 goal achieved, up to total goals
    return Math.min(Math.floor(completedSessions / 5), totalGoals);
  } catch (error) {
    console.error('Error calculating goals achieved:', error);
    return 0;
  }
}

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics for current user
// @access  Private
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    
    let stats = {};
    
    if (userRole === 'mentor') {
      // Mentor-specific statistics
      const [sessionStats, messageStats, earningsData] = await Promise.all([
        Session.getSessionStats(userId, 'mentor'),
        Message.aggregate([
          {
            $match: {
              $or: [
                { sender: userId },
                { recipient: userId }
              ]
            }
          },
          {
            $group: {
              _id: null,
              totalMessages: { $sum: 1 },
              unreadMessages: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ['$recipient', userId] },
                        { $ne: ['$status', 'read'] }
                      ]
                    },
                    1,
                    0
                  ]
                }
              }
            }
          }
        ]),
        Session.aggregate([
          {
            $match: {
              mentor: userId,
              status: 'completed',
              paymentStatus: 'paid'
            }
          },
          {
            $group: {
              _id: null,
              totalEarnings: { $sum: '$price' },
              thisMonthEarnings: {
                $sum: {
                  $cond: [
                    {
                      $gte: [
                        '$scheduledAt',
                        new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                      ]
                    },
                    '$price',
                    0
                  ]
                }
              }
            }
          }
        ])
      ]);
      
      const sessionStatsData = sessionStats[0] || {};
      const messageStatsData = messageStats[0] || {};
      const earningsStatsData = earningsData[0] || {};
      
      // Get upcoming sessions
      const upcomingSessions = await Session.getUpcomingSessions(userId, 'mentor');
      
      // Get mentee connections
      const menteeConnections = await Session.distinct('mentee', {
        mentor: userId,
        status: { $in: ['completed', 'confirmed', 'in-progress'] }
      });
      
      stats = {
        totalSessions: sessionStatsData.totalSessions || 0,
        completedSessions: sessionStatsData.completedSessions || 0,
        upcomingSessions: upcomingSessions.length,
        totalMentees: menteeConnections.length,
        totalEarnings: earningsStatsData.totalEarnings || 0,
        thisMonthEarnings: earningsStatsData.thisMonthEarnings || 0,
        averageRating: req.user.stats?.rating?.average || 0,
        totalReviews: req.user.stats?.rating?.count || 0,
        unreadMessages: messageStatsData.unreadMessages || 0,
        responseRate: sessionStatsData.completedSessions ? 
          Math.round((sessionStatsData.completedSessions / sessionStatsData.totalSessions) * 100) : 0
      };
      
    } else if (userRole === 'mentee') {
      // Mentee-specific statistics
      const [sessionStats, messageStats, learningData] = await Promise.all([
        Session.getSessionStats(userId, 'mentee'),
        Message.aggregate([
          {
            $match: {
              $or: [
                { sender: userId },
                { recipient: userId }
              ]
            }
          },
          {
            $group: {
              _id: null,
              totalMessages: { $sum: 1 },
              unreadMessages: {
                $sum: {
                  $cond: [
                    {
                      $and: [
                        { $eq: ['$recipient', userId] },
                        { $ne: ['$status', 'read'] }
                      ]
                    },
                    1,
                    0
                  ]
                }
              }
            }
          }
        ]),
        Session.aggregate([
          {
            $match: {
              mentee: userId,
              status: 'completed'
            }
          },
          {
            $group: {
              _id: null,
              totalHoursLearned: { $sum: { $divide: ['$actualDuration', 60] } },
              thisMonthHours: {
                $sum: {
                  $cond: [
                    {
                      $gte: [
                        '$scheduledAt',
                        new Date(new Date().getFullYear(), new Date().getMonth(), 1)
                      ]
                    },
                    { $divide: ['$actualDuration', 60] },
                    0
                  ]
                }
              }
            }
          }
        ])
      ]);
      
      const sessionStatsData = sessionStats[0] || {};
      const messageStatsData = messageStats[0] || {};
      const learningStatsData = learningData[0] || {};
      
      // Get upcoming sessions
      const upcomingSessions = await Session.getUpcomingSessions(userId, 'mentee');
      
      // Get mentor connections
      const mentorConnections = await Session.distinct('mentor', {
        mentee: userId,
        status: { $in: ['completed', 'confirmed', 'in-progress'] }
      });
      
      stats = {
        totalSessions: sessionStatsData.totalSessions || 0,
        completedSessions: sessionStatsData.completedSessions || 0,
        upcomingSessions: upcomingSessions.length,
        totalMentors: mentorConnections.length,
        totalHoursLearned: Math.round(learningStatsData.totalHoursLearned || 0),
        thisMonthHours: Math.round(learningStatsData.thisMonthHours || 0),
        learningStreak: await calculateLearningStreak(userId),
        completionRate: sessionStatsData.totalSessions ? 
          Math.round((sessionStatsData.completedSessions / sessionStatsData.totalSessions) * 100) : 0,
        unreadMessages: messageStatsData.unreadMessages || 0,
        goalsAchieved: await calculateGoalsAchieved(userId)
      };
    }
    
    res.json({
      status: 'success',
      data: {
        stats,
        role: userRole
      }
    });
    
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching dashboard statistics'
    });
  }
});

// @route   GET /api/dashboard/recent-activity
// @desc    Get recent activity for dashboard
// @access  Private
router.get('/recent-activity', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    const limit = parseInt(req.query.limit) || 10;
    
    let activities = [];
    
    // Get recent sessions
    const recentSessions = await Session.find({
      [userRole]: userId,
      updatedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
    })
    .populate('mentor mentee', 'name avatar')
    .sort({ updatedAt: -1 })
    .limit(limit / 2);
    
    // Get recent messages
    const recentMessages = await Message.find({
      $or: [
        { sender: userId },
        { recipient: userId }
      ],
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    })
    .populate('sender recipient', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(limit / 2);
    
    // Format session activities
    recentSessions.forEach(session => {
      const otherParticipant = userRole === 'mentor' ? session.mentee : session.mentor;
      let actionText = '';
      
      switch (session.status) {
        case 'confirmed':
          actionText = `Session confirmed with ${otherParticipant.name}`;
          break;
        case 'completed':
          actionText = `Completed session with ${otherParticipant.name}`;
          break;
        case 'cancelled':
          actionText = `Session cancelled with ${otherParticipant.name}`;
          break;
        default:
          actionText = `Session ${session.status} with ${otherParticipant.name}`;
      }
      
      activities.push({
        id: session._id,
        type: 'session',
        action: actionText,
        participant: {
          name: otherParticipant.name,
          avatar: otherParticipant.avatar
        },
        timestamp: session.updatedAt,
        metadata: {
          sessionType: session.type,
          status: session.status,
          scheduledAt: session.scheduledAt
        }
      });
    });
    
    // Format message activities (only show unique conversations)
    const conversationMap = new Map();
    recentMessages.forEach(message => {
      const otherParticipant = message.sender._id.toString() === userId.toString() 
        ? message.recipient 
        : message.sender;
      
      const conversationKey = otherParticipant._id.toString();
      
      if (!conversationMap.has(conversationKey) || 
          conversationMap.get(conversationKey).timestamp < message.createdAt) {
        
        const isReceived = message.recipient._id.toString() === userId.toString();
        const actionText = isReceived 
          ? `Received message from ${otherParticipant.name}`
          : `Sent message to ${otherParticipant.name}`;
        
        conversationMap.set(conversationKey, {
          id: message._id,
          type: 'message',
          action: actionText,
          participant: {
            name: otherParticipant.name,
            avatar: otherParticipant.avatar
          },
          timestamp: message.createdAt,
          metadata: {
            messageType: message.type,
            isRead: message.status === 'read',
            preview: message.content ? message.content.substring(0, 50) + '...' : 'Media message'
          }
        });
      }
    });
    
    // Add conversation activities
    activities.push(...conversationMap.values());
    
    // Sort all activities by timestamp
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Limit results
    activities = activities.slice(0, limit);
    
    res.json({
      status: 'success',
      data: {
        activities,
        total: activities.length
      }
    });
    
  } catch (error) {
    console.error('Recent activity error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching recent activity'
    });
  }
});

// @route   GET /api/dashboard/upcoming-sessions
// @desc    Get upcoming sessions for dashboard
// @access  Private
router.get('/upcoming-sessions', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    const limit = parseInt(req.query.limit) || 5;
    
    const upcomingSessions = await Session.find({
      [userRole]: userId,
      scheduledAt: { $gte: new Date() },
      status: { $in: ['pending', 'confirmed'] }
    })
    .populate('mentor mentee', 'name avatar title company')
    .sort({ scheduledAt: 1 })
    .limit(limit);
    
    res.json({
      status: 'success',
      data: {
        sessions: upcomingSessions,
        total: upcomingSessions.length
      }
    });
    
  } catch (error) {
    console.error('Upcoming sessions error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching upcoming sessions'
    });
  }
});

// @route   GET /api/dashboard/progress-chart
// @desc    Get progress chart data
// @access  Private
router.get('/progress-chart', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;
    const period = req.query.period || 'month'; // week, month, quarter, year
    
    let startDate;
    let groupBy;
    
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
    
    const progressData = await Session.aggregate([
      {
        $match: {
          [userRole]: userId,
          scheduledAt: { $gte: startDate },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: groupBy,
          sessionsCount: { $sum: 1 },
          totalDuration: { $sum: '$actualDuration' },
          ...(userRole === 'mentor' && {
            earnings: { $sum: '$price' }
          })
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);
    
    res.json({
      status: 'success',
      data: {
        progressData,
        period,
        total: progressData.length
      }
    });
    
  } catch (error) {
    console.error('Progress chart error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching progress chart data'
    });
  }
});

// Helper function to calculate learning streak for mentees
async function calculateLearningStreak(userId) {
  try {
    const sessions = await Session.find({
      mentee: userId,
      status: 'completed'
    }).sort({ scheduledAt: -1 });
    
    if (sessions.length === 0) return 0;
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (const session of sessions) {
      const sessionDate = new Date(session.scheduledAt);
      sessionDate.setHours(0, 0, 0, 0);
      
      const daysDiff = Math.floor((currentDate - sessionDate) / (1000 * 60 * 60 * 24));
      
      if (daysDiff <= streak + 1) {
        streak = Math.max(streak, daysDiff + 1);
        currentDate = new Date(sessionDate);
      } else {
        break;
      }
    }
    
    return streak;
  } catch (error) {
    console.error('Calculate learning streak error:', error);
    return 0;
  }
}

// Helper function to calculate goals achieved for mentees
async function calculateGoalsAchieved(userId) {
  try {
    const user = await User.findById(userId);
    const totalGoals = user.menteeProfile?.goals?.length || 0;
    
    // For now, return a calculated percentage based on completed sessions
    // In a real app, you'd track goal completion more granularly
    const completedSessions = await Session.countDocuments({
      mentee: userId,
      status: 'completed'
    });
    
    const goalsAchieved = Math.min(Math.floor(completedSessions / 5), totalGoals);
    return goalsAchieved;
  } catch (error) {
    console.error('Calculate goals achieved error:', error);
    return 0;
  }
}

module.exports = router;

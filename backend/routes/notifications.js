const express = require('express');
const User = require('../models/User');
const Session = require('../models/Session');
const Message = require('../models/Message');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/notifications
// @desc    Get user's notifications
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 20, unreadOnly = false } = req.query;
    
    // Generate notifications from recent sessions and messages
    const notifications = [];
    
    // Get recent sessions for notifications
    const recentSessions = await Session.find({
      $or: [
        { mentor: userId },
        { mentee: userId }
      ],
      updatedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    })
    .populate('mentor mentee', 'name avatar')
    .sort({ updatedAt: -1 })
    .limit(10);

    // Get recent messages for notifications
    const recentMessages = await Message.find({
      recipient: userId,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    })
    .populate('sender', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(10);

    // Create session notifications
    recentSessions.forEach(session => {
      const isUserMentor = session.mentor._id.toString() === userId.toString();
      const otherUser = isUserMentor ? session.mentee : session.mentor;
      
      let title, message, type, actionUrl;
      
      switch (session.status) {
        case 'pending':
          if (isUserMentor) {
            title = 'New Session Request';
            message = `${otherUser.name} has requested a session`;
            type = 'session_request';
            actionUrl = `/mentor-dashboard?tab=sessions&session=${session._id}`;
          } else {
            title = 'Session Request Sent';
            message = `Your session request to ${otherUser.name} is pending`;
            type = 'session_pending';
            actionUrl = `/mentee-dashboard?tab=sessions&session=${session._id}`;
          }
          break;
        case 'confirmed':
          title = 'Session Confirmed';
          message = `Your session with ${otherUser.name} has been confirmed`;
          type = 'session_confirmed';
          actionUrl = isUserMentor ? `/mentor-dashboard?tab=sessions` : `/mentee-dashboard?tab=sessions`;
          break;
        case 'completed':
          title = 'Session Completed';
          message = `Your session with ${otherUser.name} has been completed`;
          type = 'session_completed';
          actionUrl = isUserMentor ? `/mentor-dashboard?tab=sessions` : `/mentee-dashboard?tab=sessions`;
          break;
        case 'cancelled':
          title = 'Session Cancelled';
          message = `Your session with ${otherUser.name} has been cancelled`;
          type = 'session_cancelled';
          actionUrl = isUserMentor ? `/mentor-dashboard?tab=sessions` : `/mentee-dashboard?tab=sessions`;
          break;
        default:
          title = 'Session Update';
          message = `Session with ${otherUser.name} has been updated`;
          type = 'session_update';
          actionUrl = isUserMentor ? `/mentor-dashboard?tab=sessions` : `/mentee-dashboard?tab=sessions`;
      }

      notifications.push({
        _id: `session_${session._id}`,
        title,
        message,
        type,
        relatedUser: {
          _id: otherUser._id,
          name: otherUser.name,
          avatar: otherUser.avatar
        },
        isRead: Math.random() > 0.4, // Random for demo
        priority: session.status === 'pending' ? 'high' : 'medium',
        actionUrl,
        createdAt: session.updatedAt,
        metadata: {
          sessionId: session._id,
          sessionType: session.type,
          sessionStatus: session.status
        }
      });
    });

    // Create message notifications
    recentMessages.forEach(message => {
      notifications.push({
        _id: `message_${message._id}`,
        title: 'New Message',
        message: `${message.sender.name} sent you a message`,
        type: 'new_message',
        relatedUser: {
          _id: message.sender._id,
          name: message.sender.name,
          avatar: message.sender.avatar
        },
        isRead: message.status === 'read',
        priority: 'medium',
        actionUrl: `/messages?user=${message.sender._id}`,
        createdAt: message.createdAt,
        metadata: {
          messageId: message._id,
          messageType: message.type,
          messagePreview: message.content ? message.content.substring(0, 50) + '...' : 'Media message'
        }
      });
    });

    // Add some system notifications for demo
    if (req.user.role === 'mentee') {
      notifications.push({
        _id: 'system_achievement_1',
        title: 'Achievement Unlocked! 🎉',
        message: 'You completed 5 sessions this month!',
        type: 'achievement',
        relatedUser: null,
        isRead: false,
        priority: 'low',
        actionUrl: '/mentee-dashboard?tab=progress',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        metadata: {
          achievementType: 'session_milestone',
          value: 5
        }
      });
    }

    if (req.user.role === 'mentor') {
      notifications.push({
        _id: 'system_reminder_1',
        title: 'Weekly Summary Ready',
        message: 'Your weekly mentoring summary is available',
        type: 'reminder',
        relatedUser: null,
        isRead: Math.random() > 0.5,
        priority: 'low',
        actionUrl: '/mentor-dashboard?tab=analytics',
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
        metadata: {
          reminderType: 'weekly_summary'
        }
      });
    }

    // Sort by creation date (newest first)
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Filter unread if requested
    let filteredNotifications = notifications;
    if (unreadOnly === 'true') {
      filteredNotifications = notifications.filter(n => !n.isRead);
    }

    // Apply limit
    const limitedNotifications = filteredNotifications.slice(0, parseInt(limit));
    const unreadCount = notifications.filter(n => !n.isRead).length;

    res.json({
      status: 'success',
      data: {
        notifications: limitedNotifications,
        total: filteredNotifications.length,
        unreadCount
      }
    });

  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching notifications'
    });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', authMiddleware, async (req, res) => {
  try {
    const notificationId = req.params.id;
    
    // For demo purposes, just return success
    // In a real app, you'd update the notification in database
    res.json({
      status: 'success',
      message: 'Notification marked as read'
    });

  } catch (error) {
    console.error('Mark notification as read error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while marking notification as read'
    });
  }
});

// @route   PUT /api/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', authMiddleware, async (req, res) => {
  try {
    // For demo purposes, just return success
    // In a real app, you'd update all user's notifications
    res.json({
      status: 'success',
      message: 'All notifications marked as read'
    });

  } catch (error) {
    console.error('Mark all notifications as read error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while marking all notifications as read'
    });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const notificationId = req.params.id;
    
    // For demo purposes, just return success
    // In a real app, you'd delete the notification from database
    res.json({
      status: 'success',
      message: 'Notification deleted successfully'
    });

  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while deleting notification'
    });
  }
});

// @route   GET /api/notifications/count
// @desc    Get unread notifications count
// @access  Private
router.get('/count', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Get unread messages count
    const unreadMessages = await Message.countDocuments({
      recipient: userId,
      status: { $ne: 'read' }
    });

    // Get pending sessions count (for mentors)
    const pendingSessions = await Session.countDocuments({
      mentor: userId,
      status: 'pending'
    });

    // Calculate total unread count
    const unreadCount = unreadMessages + pendingSessions;

    res.json({
      status: 'success',
      data: {
        unreadCount,
        breakdown: {
          messages: unreadMessages,
          sessions: pendingSessions
        }
      }
    });

  } catch (error) {
    console.error('Get notifications count error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching notifications count'
    });
  }
});

module.exports = router;

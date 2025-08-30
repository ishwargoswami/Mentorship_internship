const express = require('express');
const { body, validationResult } = require('express-validator');
const Session = require('../models/Session');
const { authMiddleware, requireSessionParticipant } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/conference/:sessionId
// @desc    Get conference details for a session
// @access  Private (Session participants only)
router.get('/:sessionId', [authMiddleware, requireSessionParticipant], async (req, res) => {
  try {
    const session = req.session;
    const userId = req.user._id.toString();
    const userRole = req.userRole;

    // Generate or get meeting link
    let meetingLink = session.meetingLink;
    if (!meetingLink) {
      // Generate a unique meeting room ID
      const roomId = `session-${session._id}-${Date.now()}`;
      meetingLink = `${process.env.FRONTEND_URL}/conference/room/${roomId}`;
      
      // Update session with meeting link
      await Session.findByIdAndUpdate(session._id, { 
        meetingLink,
        meetingRoomId: roomId 
      });
    }

    // Prepare conference data
    const conferenceData = {
      sessionId: session._id,
      roomId: session.meetingRoomId || `session-${session._id}`,
      meetingLink,
      sessionDetails: {
        title: session.title,
        description: session.description,
        type: session.type,
        scheduledAt: session.scheduledAt,
        duration: session.duration,
        status: session.status
      },
      participants: {
        mentor: {
          _id: session.mentor._id || session.mentor,
          name: session.mentor.name || 'Mentor',
          avatar: session.mentor.avatar,
          role: 'mentor'
        },
        mentee: {
          _id: session.mentee._id || session.mentee,
          name: session.mentee.name || 'Mentee',
          avatar: session.mentee.avatar,
          role: 'mentee'
        }
      },
      currentUser: {
        _id: userId,
        role: userRole,
        name: req.user.name,
        avatar: req.user.avatar
      },
      settings: {
        recording: session.recordingEnabled || false,
        transcription: session.transcriptionEnabled || false,
        screenShare: true,
        chat: true
      }
    };

    res.json({
      status: 'success',
      data: conferenceData
    });

  } catch (error) {
    console.error('Get conference details error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching conference details'
    });
  }
});

// @route   POST /api/conference/:sessionId/start
// @desc    Start a conference session
// @access  Private (Session participants only)
router.post('/:sessionId/start', [authMiddleware, requireSessionParticipant], async (req, res) => {
  try {
    const session = req.session;
    const userId = req.user._id.toString();

    // Check if session can be started
    const now = new Date();
    const sessionTime = new Date(session.scheduledAt);
    const timeDiff = Math.abs(now.getTime() - sessionTime.getTime());
    const minutesDiff = Math.ceil(timeDiff / (1000 * 60));

    // Allow starting 15 minutes before or after scheduled time
    if (minutesDiff > 15 && session.status === 'pending') {
      return res.status(400).json({
        status: 'error',
        message: 'Session can only be started within 15 minutes of scheduled time'
      });
    }

    // Update session status
    await Session.findByIdAndUpdate(session._id, {
      status: 'in-progress',
      actualStartTime: now,
      updatedAt: now
    });

    // Log session start event
    console.log(`Session ${session._id} started by user ${userId}`);

    res.json({
      status: 'success',
      message: 'Session started successfully',
      data: {
        sessionId: session._id,
        startedAt: now,
        status: 'in-progress'
      }
    });

  } catch (error) {
    console.error('Start conference error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while starting conference'
    });
  }
});

// @route   POST /api/conference/:sessionId/end
// @desc    End a conference session
// @access  Private (Session participants only)
router.post('/:sessionId/end', [
  authMiddleware, 
  requireSessionParticipant,
  body('duration')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive integer'),
  body('summary')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Summary cannot exceed 1000 characters')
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

    const session = req.session;
    const userId = req.user._id.toString();
    const { duration, summary, recording } = req.body;

    const now = new Date();
    const actualDuration = duration || session.duration;

    // Update session with completion details
    const updateData = {
      status: 'completed',
      actualEndTime: now,
      actualDuration,
      updatedAt: now
    };

    if (summary) {
      updateData.sessionSummary = summary;
    }

    if (recording) {
      updateData.recordingUrl = recording.url;
      updateData.recordingDuration = recording.duration;
    }

    await Session.findByIdAndUpdate(session._id, updateData);

    // Log session completion
    console.log(`Session ${session._id} completed by user ${userId}, duration: ${actualDuration} minutes`);

    res.json({
      status: 'success',
      message: 'Session ended successfully',
      data: {
        sessionId: session._id,
        endedAt: now,
        duration: actualDuration,
        status: 'completed'
      }
    });

  } catch (error) {
    console.error('End conference error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while ending conference'
    });
  }
});

// @route   POST /api/conference/:sessionId/join
// @desc    Join a conference session
// @access  Private (Session participants only)
router.post('/:sessionId/join', [authMiddleware, requireSessionParticipant], async (req, res) => {
  try {
    const session = req.session;
    const userId = req.user._id.toString();
    const userRole = req.userRole;

    // Check if session is available for joining
    if (session.status === 'cancelled') {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot join cancelled session'
      });
    }

    if (session.status === 'completed') {
      return res.status(400).json({
        status: 'error',
        message: 'Session has already been completed'
      });
    }

    // Log join event
    console.log(`User ${userId} (${userRole}) joined session ${session._id}`);

    // Return join confirmation with WebRTC configuration
    res.json({
      status: 'success',
      message: 'Successfully joined session',
      data: {
        sessionId: session._id,
        userId,
        userRole,
        joinedAt: new Date(),
        rtcConfig: {
          iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' }
          ]
        }
      }
    });

  } catch (error) {
    console.error('Join conference error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while joining conference'
    });
  }
});

// @route   POST /api/conference/:sessionId/leave
// @desc    Leave a conference session
// @access  Private (Session participants only)
router.post('/:sessionId/leave', [authMiddleware, requireSessionParticipant], async (req, res) => {
  try {
    const session = req.session;
    const userId = req.user._id.toString();
    const userRole = req.userRole;

    // Log leave event
    console.log(`User ${userId} (${userRole}) left session ${session._id}`);

    res.json({
      status: 'success',
      message: 'Successfully left session',
      data: {
        sessionId: session._id,
        userId,
        leftAt: new Date()
      }
    });

  } catch (error) {
    console.error('Leave conference error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while leaving conference'
    });
  }
});

// @route   GET /api/conference/room/:roomId
// @desc    Get room details for direct room access
// @access  Private
router.get('/room/:roomId', authMiddleware, async (req, res) => {
  try {
    const roomId = req.params.roomId;
    const userId = req.user._id;

    // Find session by room ID
    const session = await Session.findOne({ 
      meetingRoomId: roomId 
    }).populate('mentor mentee', 'name avatar email');

    if (!session) {
      return res.status(404).json({
        status: 'error',
        message: 'Conference room not found'
      });
    }

    // Check if user is participant
    const isMentor = session.mentor._id.toString() === userId.toString();
    const isMentee = session.mentee._id.toString() === userId.toString();

    if (!isMentor && !isMentee) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied. You are not a participant in this session.'
      });
    }

    // Redirect to session conference endpoint
    res.json({
      status: 'success',
      data: {
        sessionId: session._id,
        redirectUrl: `/api/conference/${session._id}`
      }
    });

  } catch (error) {
    console.error('Get room details error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching room details'
    });
  }
});

module.exports = router;

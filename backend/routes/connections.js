const express = require('express');
const router = express.Router();
const Connection = require('../models/Connection');
const User = require('../models/User');
const { authMiddleware, requireMentee, requireMentor } = require('../middleware/auth');

// @route   POST /api/connections/send
// @desc    Send a connection request from mentee to mentor
// @access  Private (Mentee only, but with better error handling)
router.post('/send', authMiddleware, async (req, res) => {
  try {
    console.log('🔵 POST /connections/send - Request received');
    console.log('👤 User:', req.user ? req.user._id : 'No user');
    console.log('👤 User role:', req.user ? req.user.role : 'No role');
    console.log('📦 Body:', req.body);
    
    // Check user role with detailed error message
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required'
      });
    }
    
    if (req.user.role !== 'mentee') {
      return res.status(403).json({
        status: 'error',
        message: `Only mentees can send connection requests. Your current role is: ${req.user.role}. Please contact support if you need to change your role.`
      });
    }
    
    const {
      mentorId,
      requestMessage,
      connectionType = 'mentorship',
      duration = 'ongoing',
      goals = [],
      preferredSchedule = {}
    } = req.body;

    // Validate mentor exists and is a mentor
    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== 'mentor') {
      return res.status(404).json({
        status: 'error',
        message: 'Mentor not found'
      });
    }

    // Check if connection request already exists
    const existingConnection = await Connection.findConnectionBetween(req.user._id, mentorId);
    if (existingConnection) {
      return res.status(400).json({
        status: 'error',
        message: `Connection request already exists with status: ${existingConnection.status}`,
        data: { existingConnection }
      });
    }

    // Create new connection request
    const connection = new Connection({
      mentee: req.user._id,
      mentor: mentorId,
      requestMessage,
      connectionType,
      duration,
      goals,
      preferredSchedule: {
        frequency: preferredSchedule.frequency || 'weekly',
        duration: preferredSchedule.duration || 60,
        timezone: preferredSchedule.timezone || req.user.timezone || 'UTC'
      }
    });

    await connection.save();

    // Populate the connection with user details
    await connection.populate([
      { path: 'mentee', select: 'name email avatar bio menteeProfile' },
      { path: 'mentor', select: 'name email avatar bio mentorProfile' }
    ]);

    // Send real-time notification to mentor
    if (req.io) {
      req.io.to(`user-${mentorId}`).emit('new-connection-request', {
        type: 'connection_request',
        connection,
        message: `${req.user.name} sent you a connection request`
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Connection request sent successfully',
      data: { connection }
    });

  } catch (error) {
    console.error('Send connection request error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to send connection request',
      error: error.message
    });
  }
});

// @route   GET /api/connections
// @desc    Get all connections for current user (both received and sent)
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 50 } = req.query;
    
    // Build query for both received and sent connections
    const query = {
      $or: [
        { mentor: req.user._id },
        { mentee: req.user._id }
      ]
    };
    
    if (status !== 'all') {
      query.status = status;
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { requestedAt: -1 },
      populate: [
        { path: 'mentee', select: 'name email avatar bio menteeProfile' },
        { path: 'mentor', select: 'name email avatar bio mentorProfile' }
      ]
    };

    const connections = await Connection.paginate(query, options);

    res.json({
      status: 'success',
      data: connections.docs,
      pagination: {
        page: connections.page,
        pages: connections.totalPages,
        total: connections.totalDocs,
        limit: connections.limit,
        hasNext: connections.hasNextPage,
        hasPrev: connections.hasPrevPage
      }
    });

  } catch (error) {
    console.error('Get connections error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch connections',
      error: error.message
    });
  }
});

// @route   GET /api/connections/received
// @desc    Get connection requests received by mentor
// @access  Private (Mentor only)
router.get('/received', authMiddleware, requireMentor, async (req, res) => {
  try {
    const { status = 'pending', page = 1, limit = 10 } = req.query;
    
    const query = { mentor: req.user._id };
    if (status !== 'all') {
      query.status = status;
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { requestedAt: -1 },
      populate: {
        path: 'mentee',
        select: 'name email avatar bio menteeProfile stats'
      }
    };

    const connections = await Connection.paginate(query, options);

    res.json({
      status: 'success',
      data: {
        connections: connections.docs,
        pagination: {
          page: connections.page,
          pages: connections.totalPages,
          total: connections.totalDocs,
          limit: connections.limit,
          hasNext: connections.hasNextPage,
          hasPrev: connections.hasPrevPage
        }
      }
    });

  } catch (error) {
    console.error('Get received connections error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch connection requests',
      error: error.message
    });
  }
});

// @route   GET /api/connections/sent
// @desc    Get connection requests sent by mentee
// @access  Private (Mentee only)
router.get('/sent', authMiddleware, requireMentee, async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 10 } = req.query;
    
    const query = { mentee: req.user._id };
    if (status !== 'all') {
      query.status = status;
    }

    const connections = await Connection.find(query)
      .populate('mentor', 'name email avatar bio mentorProfile stats')
      .sort({ requestedAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Connection.countDocuments(query);

    res.json({
      status: 'success',
      data: {
        connections,
        pagination: {
          page: parseInt(page),
          total,
          pages: Math.ceil(total / parseInt(limit)),
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get sent connections error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch sent connection requests',
      error: error.message
    });
  }
});

// @route   PUT /api/connections/:connectionId/accept
// @desc    Accept a connection request
// @access  Private (Mentor only)
router.put('/:connectionId/accept', authMiddleware, requireMentor, async (req, res) => {
  try {
    const { connectionId } = req.params;
    const { responseMessage = '' } = req.body;

    const connection = await Connection.findById(connectionId);
    
    if (!connection) {
      return res.status(404).json({
        status: 'error',
        message: 'Connection request not found'
      });
    }

    // Verify the mentor owns this connection request
    if (connection.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Unauthorized to accept this connection request'
      });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({
        status: 'error',
        message: `Connection request already ${connection.status}`
      });
    }

    // Accept the connection
    await connection.accept(responseMessage);

    // Update both users' mentor/mentee lists
    await Promise.all([
      User.findByIdAndUpdate(connection.mentee, {
        $addToSet: { 'menteeProfile.mentors': connection.mentor }
      }),
      User.findByIdAndUpdate(connection.mentor, {
        $addToSet: { 'mentorProfile.mentees': connection.mentee }
      })
    ]);

    // Create a conversation between mentor and mentee
    const Message = require('../models/Message');
    try {
      // Check if they already have messages between them
      const existingMessage = await Message.findOne({
        $or: [
          { sender: connection.mentor, recipient: connection.mentee },
          { sender: connection.mentee, recipient: connection.mentor }
        ]
      });

      // If no existing messages, create an initial system message
      if (!existingMessage) {
        // Get mentor and mentee info for personalized message
        const [mentorInfo, menteeInfo] = await Promise.all([
          User.findById(connection.mentor).select('name'),
          User.findById(connection.mentee).select('name')
        ]);

        console.log('💬 Creating initial system message between mentor:', connection.mentor, 'and mentee:', connection.mentee);
        const systemMessage = new Message({
          sender: connection.mentor,
          recipient: connection.mentee,
          content: `🎉 Great news! ${mentorInfo.name} has accepted your ${connection.connectionType} request. You can now start chatting and schedule sessions together. Welcome to your mentorship journey!`,
          type: 'system',
          status: 'delivered',
          createdAt: new Date()
        });
        
        await systemMessage.save();
        console.log('✅ Created initial conversation between mentor and mentee. Message ID:', systemMessage._id);
        
        // Verify the message was saved by checking if we can find it
        const savedMessage = await Message.findById(systemMessage._id);
        console.log('🔍 Verified saved message exists:', savedMessage ? 'Yes' : 'No');
      }
    } catch (messageError) {
      console.error('❌ Failed to create initial conversation:', messageError);
      // Don't fail the connection acceptance if message creation fails
    }

    // Populate the connection
    await connection.populate([
      { path: 'mentee', select: 'name email avatar bio' },
      { path: 'mentor', select: 'name email avatar bio' }
    ]);

    // Send real-time notification to mentee
    if (req.io) {
      req.io.to(`user-${connection.mentee}`).emit('connection-accepted', {
        type: 'connection_accepted',
        connection,
        message: `${req.user.name} accepted your connection request`
      });
      
      // Also notify the mentor (who accepted) to refresh their mentees list
      req.io.to(`user-${req.user._id}`).emit('connection-accepted', {
        type: 'connection_accepted',
        connection,
        message: `You accepted ${connection.mentee.name}'s connection request`
      });
    }

    res.json({
      status: 'success',
      message: 'Connection request accepted successfully',
      data: { connection }
    });

  } catch (error) {
    console.error('Accept connection error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to accept connection request',
      error: error.message
    });
  }
});

// @route   PUT /api/connections/:connectionId/reject
// @desc    Reject a connection request
// @access  Private (Mentor only)
router.put('/:connectionId/reject', authMiddleware, requireMentor, async (req, res) => {
  try {
    const { connectionId } = req.params;
    const { responseMessage = '' } = req.body;

    const connection = await Connection.findById(connectionId);
    
    if (!connection) {
      return res.status(404).json({
        status: 'error',
        message: 'Connection request not found'
      });
    }

    // Verify the mentor owns this connection request
    if (connection.mentor.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Unauthorized to reject this connection request'
      });
    }

    if (connection.status !== 'pending') {
      return res.status(400).json({
        status: 'error',
        message: `Connection request already ${connection.status}`
      });
    }

    // Reject the connection
    await connection.reject(responseMessage);

    // Populate the connection
    await connection.populate([
      { path: 'mentee', select: 'name email avatar bio' },
      { path: 'mentor', select: 'name email avatar bio' }
    ]);

    // Send real-time notification to mentee
    if (req.io) {
      req.io.to(`user-${connection.mentee}`).emit('connection-rejected', {
        type: 'connection_rejected',
        connection,
        message: `${req.user.name} declined your connection request`
      });
    }

    res.json({
      status: 'success',
      message: 'Connection request rejected',
      data: { connection }
    });

  } catch (error) {
    console.error('Reject connection error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to reject connection request',
      error: error.message
    });
  }
});

// @route   PUT /api/connections/:connectionId/cancel
// @desc    Cancel a connection request (mentee) or disconnect (mentor/mentee)
// @access  Private
router.put('/:connectionId/cancel', authMiddleware, async (req, res) => {
  try {
    const { connectionId } = req.params;

    const connection = await Connection.findById(connectionId);
    
    if (!connection) {
      return res.status(404).json({
        status: 'error',
        message: 'Connection not found'
      });
    }

    // Check if user is part of this connection
    const isAuthorized = connection.mentee.toString() === req.user._id.toString() || 
                        connection.mentor.toString() === req.user._id.toString();
    
    if (!isAuthorized) {
      return res.status(403).json({
        status: 'error',
        message: 'Unauthorized to modify this connection'
      });
    }

    // If connection is accepted, remove from both users' lists
    if (connection.status === 'accepted') {
      await Promise.all([
        User.findByIdAndUpdate(connection.mentee, {
          $pull: { 'menteeProfile.mentors': connection.mentor }
        }),
        User.findByIdAndUpdate(connection.mentor, {
          $pull: { 'mentorProfile.mentees': connection.mentee }
        })
      ]);
    }

    // Mark as cancelled
    await connection.cancel();

    // Populate the connection
    await connection.populate([
      { path: 'mentee', select: 'name email avatar bio' },
      { path: 'mentor', select: 'name email avatar bio' }
    ]);

    // Send real-time notification to the other user
    const otherUserId = connection.mentee.toString() === req.user._id.toString() 
      ? connection.mentor 
      : connection.mentee;
    
    if (req.io) {
      req.io.to(`user-${otherUserId}`).emit('connection-cancelled', {
        type: 'connection_cancelled',
        connection,
        message: `${req.user.name} cancelled the connection request`
      });
    }

    res.json({
      status: 'success',
      message: connection.status === 'accepted' ? 'Connection ended successfully' : 'Connection request cancelled',
      data: { connection }
    });

  } catch (error) {
    console.error('Cancel connection error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to cancel connection',
      error: error.message
    });
  }
});

// @route   DELETE /api/connections/:connectionId
// @desc    Delete a connection request (mentee) or disconnect (mentor/mentee) - Alternative endpoint
// @access  Private
router.delete('/:connectionId', authMiddleware, async (req, res) => {
  try {
    const { connectionId } = req.params;

    const connection = await Connection.findById(connectionId);
    
    if (!connection) {
      return res.status(404).json({
        status: 'error',
        message: 'Connection not found'
      });
    }

    // Check if user is part of this connection
    const isAuthorized = connection.mentee.toString() === req.user._id.toString() || 
                        connection.mentor.toString() === req.user._id.toString();
    
    if (!isAuthorized) {
      return res.status(403).json({
        status: 'error',
        message: 'Unauthorized to modify this connection'
      });
    }

    // If connection is accepted, remove from both users' lists
    if (connection.status === 'accepted') {
      await Promise.all([
        User.findByIdAndUpdate(connection.mentee, {
          $pull: { 'menteeProfile.mentors': connection.mentor }
        }),
        User.findByIdAndUpdate(connection.mentor, {
          $pull: { 'mentorProfile.mentees': connection.mentee }
        })
      ]);
    }

    // Mark as cancelled
    await connection.cancel();

    res.json({
      status: 'success',
      message: connection.status === 'accepted' ? 'Connection ended successfully' : 'Connection request cancelled',
      data: { connection }
    });

  } catch (error) {
    console.error('Cancel connection error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to cancel connection',
      error: error.message
    });
  }
});

// @route   GET /api/connections/my-mentors
// @desc    Get mentee's connected mentors
// @access  Private (Mentee only)
router.get('/my-mentors', authMiddleware, requireMentee, async (req, res) => {
  try {
    const connections = await Connection.findAcceptedForMentee(req.user._id);

    res.json({
      status: 'success',
      data: {
        mentors: connections.map(conn => ({
          connection: conn,
          mentor: conn.mentor,
          connectedAt: conn.respondedAt,
          connectionType: conn.connectionType,
          goals: conn.goals
        }))
      }
    });

  } catch (error) {
    console.error('Get my mentors error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch mentors',
      error: error.message
    });
  }
});

// @route   GET /api/connections/my-mentees
// @desc    Get mentor's connected mentees
// @access  Private (Mentor only)
router.get('/my-mentees', authMiddleware, requireMentor, async (req, res) => {
  try {
    const connections = await Connection.findAcceptedForMentor(req.user._id);

    res.json({
      status: 'success',
      data: {
        mentees: connections.map(conn => ({
          connection: conn,
          mentee: conn.mentee,
          connectedAt: conn.respondedAt,
          connectionType: conn.connectionType,
          goals: conn.goals
        }))
      }
    });

  } catch (error) {
    console.error('Get my mentees error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch mentees',
      error: error.message
    });
  }
});

// @route   GET /api/connections/:connectionId
// @desc    Get connection details
// @access  Private
router.get('/:connectionId', authMiddleware, async (req, res) => {
  try {
    const { connectionId } = req.params;

    const connection = await Connection.findById(connectionId)
      .populate('mentee', 'name email avatar bio menteeProfile stats')
      .populate('mentor', 'name email avatar bio mentorProfile stats');
    
    if (!connection) {
      return res.status(404).json({
        status: 'error',
        message: 'Connection not found'
      });
    }

    // Check if user is part of this connection
    const isAuthorized = connection.mentee._id.toString() === req.user._id.toString() || 
                        connection.mentor._id.toString() === req.user._id.toString();
    
    if (!isAuthorized) {
      return res.status(403).json({
        status: 'error',
        message: 'Unauthorized to view this connection'
      });
    }

    res.json({
      status: 'success',
      data: { connection }
    });

  } catch (error) {
    console.error('Get connection details error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch connection details',
      error: error.message
    });
  }
});

module.exports = router;

const express = require('express');
const { body, validationResult } = require('express-validator');
const Message = require('../models/Message');
const User = require('../models/User');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/messages/conversations
// @desc    Get user's conversations (Enhanced format)
// @access  Private
router.get('/conversations', authMiddleware, async (req, res) => {
  try {
    console.log('📋 Fetching conversations for user:', req.user._id);
    
    // First, let's check if there are any messages for this user at all
    const allUserMessages = await Message.find({
      $or: [
        { sender: req.user._id },
        { recipient: req.user._id }
      ]
    }).limit(5);
    console.log('📄 Total messages for user:', allUserMessages.length);
    if (allUserMessages.length > 0) {
      console.log('📝 Sample message:', {
        id: allUserMessages[0]._id,
        sender: allUserMessages[0].sender,
        recipient: allUserMessages[0].recipient,
        content: allUserMessages[0].content.substring(0, 50),
        type: allUserMessages[0].type
      });
    }
    
    const conversations = await Message.getUserConversations(req.user._id);
    console.log('💬 Raw conversations from getUserConversations:', conversations.length);
    
    // If no conversations from messages, get conversations based on connections
    let enhancedConversations = [];
    
    if (conversations.length > 0) {
      console.log('📋 Sample conversation:', {
        participantId: conversations[0].participant?._id,
        participantName: conversations[0].participant?.name,
        lastMessageContent: conversations[0].lastMessage?.content?.substring(0, 50),
        unreadCount: conversations[0].unreadCount
      });
      
      // Transform to match frontend expected format
      enhancedConversations = conversations.map(conv => ({
        _id: `conv_${conv.participant._id}`,
        participants: [
          req.user, // Current user
          conv.participant // Other participant
        ],
        type: 'direct',
        unreadCount: conv.unreadCount,
        isArchived: false,
        isMuted: false,
        lastMessage: conv.lastMessage ? {
          _id: conv.lastMessage._id,
          conversationId: `conv_${conv.participant._id}`,
          sender: conv.lastMessage.sender,
          content: conv.lastMessage.content,
          type: conv.lastMessage.type,
          reactions: [],
          readBy: [],
          deliveredTo: [],
          isEdited: conv.lastMessage.isEdited || false,
          isDeleted: false,
          createdAt: conv.lastMessage.createdAt,
          updatedAt: conv.lastMessage.updatedAt
        } : null,
        createdAt: conv.lastMessage ? conv.lastMessage.createdAt : new Date().toISOString(),
        updatedAt: conv.lastMessage ? conv.lastMessage.updatedAt : new Date().toISOString()
      }));
    } else {
      console.log('📭 No message-based conversations found, creating from connections...');
      
      // Fallback: Create conversations based on connections
      const Connection = require('../models/Connection');
      const User = require('../models/User');
      
      // Get accepted connections for this user
      const connections = await Connection.find({
        $or: [
          { mentor: req.user._id, status: 'accepted' },
          { mentee: req.user._id, status: 'accepted' }
        ]
      }).populate([
        { path: 'mentor', select: 'name email avatar role bio' },
        { path: 'mentee', select: 'name email avatar role bio' }
      ]);
      
      console.log('🔗 Found', connections.length, 'accepted connections');
      
      // Create conversation objects for each connection
      enhancedConversations = connections.map(conn => {
        const otherUser = conn.mentor._id.toString() === req.user._id.toString() ? conn.mentee : conn.mentor;
        
        return {
          _id: `conv_${otherUser._id}`,
          participants: [req.user, otherUser],
          type: 'direct',
          unreadCount: 0,
          isArchived: false,
          isMuted: false,
          lastMessage: null,
          createdAt: conn.connectedAt || conn.createdAt || new Date().toISOString(),
          updatedAt: conn.updatedAt || new Date().toISOString()
        };
      });
      
      console.log('✅ Created', enhancedConversations.length, 'conversations from connections');
    }

    res.json({
      status: 'success',
      data: {
        conversations: enhancedConversations,
        total: enhancedConversations.length
      }
    });

  } catch (error) {
    console.error('Get conversations error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching conversations'
    });
  }
});

// @route   GET /api/messages/conversation/:conversationId
// @desc    Get conversation messages by conversation ID
// @access  Private
router.get('/conversation/:conversationId', authMiddleware, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    console.log('📨 Fetching conversation:', conversationId, 'for user:', req.user._id);

    // Extract user ID from conversation ID (format: conv_userId)
    const otherUserId = conversationId.replace('conv_', '');

    // Validate other user exists
    const otherUser = await User.findById(otherUserId).select('name avatar role');
    if (!otherUser) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Get conversation messages
    const messages = await Message.getConversation(
      req.user._id,
      otherUserId,
      parseInt(page),
      parseInt(limit)
    );

    // Transform messages to enhanced format
    const enhancedMessages = messages.reverse().map(msg => ({
      _id: msg._id,
      conversationId: conversationId,
      sender: msg.sender,
      content: msg.content,
      type: msg.type,
      fileInfo: msg.fileInfo,
      voiceInfo: msg.voiceInfo,
      sessionInfo: msg.sessionInfo,
      replyTo: msg.replyTo,
      reactions: msg.reactions.map(r => ({
        _id: r._id,
        emoji: r.emoji,
        users: [r.user],
        count: 1
      })),
      readBy: msg.status === 'read' ? [{ userId: msg.recipient, readAt: msg.readAt }] : [],
      deliveredTo: msg.status === 'delivered' || msg.status === 'read' ? [msg.recipient] : [],
      isEdited: msg.isEdited,
      isDeleted: false,
      createdAt: msg.createdAt,
      updatedAt: msg.updatedAt
    }));

    // Mark messages as read
    await Message.markConversationAsRead(req.user._id, otherUserId);

    res.json({
      status: 'success',
      data: {
        messages: enhancedMessages,
        participant: otherUser,
        total: enhancedMessages.length
      }
    });

  } catch (error) {
    console.error('Get conversation error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching conversation'
    });
  }
});

// @route   GET /api/messages/conversation-user/:userId
// @desc    Get conversation with specific user (backward compatibility)
// @access  Private
router.get('/conversation-user/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    const conversationId = `conv_${userId}`;
    
    // Redirect to the enhanced conversation endpoint
    req.params.conversationId = conversationId;
    return router.handle(req, res);

  } catch (error) {
    console.error('Get conversation by user error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching conversation'
    });
  }
});

// @route   POST /api/messages
// @desc    Send a message
// @access  Private
router.post('/', [
  authMiddleware,
  
  body('conversationId')
    .optional()
    .isString()
    .withMessage('Invalid conversation ID'),
  
  body('recipientId')
    .optional()
    .isMongoId()
    .withMessage('Invalid recipient ID'),
  
  body('content')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Message content cannot exceed 2000 characters'),
  
  body('type')
    .optional()
    .isIn(['text', 'file', 'image', 'voice', 'session'])
    .withMessage('Invalid message type'),
    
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

    const {
      conversationId,
      recipientId,
      content,
      type = 'text',
      fileInfo,
      voiceInfo,
      sessionInfo,
      replyTo
    } = req.body;

    console.log('📤 Sending message:', { conversationId, recipientId, type, content: content?.substring(0, 50) });

    // Determine recipient ID from conversation ID if not provided
    let actualRecipientId = recipientId;
    if (conversationId && !recipientId) {
      actualRecipientId = conversationId.replace('conv_', '');
    }

    // Validate recipient exists
    const recipient = await User.findById(actualRecipientId);
    if (!recipient) {
      return res.status(404).json({
        status: 'error',
        message: 'Recipient not found'
      });
    }

    // Validate content based on type
    if (type === 'text' && !content) {
      return res.status(400).json({
        status: 'error',
        message: 'Content is required for text messages'
      });
    }

    // Create message
    const messageData = {
      sender: req.user._id,
      recipient: actualRecipientId,
      type,
      content,
      fileInfo,
      voiceInfo,
      sessionInfo,
      replyTo
    };

    const message = new Message(messageData);
    await message.save();

    // Populate message data
    await message.populate('sender recipient', 'name avatar role');
    if (replyTo) {
      await message.populate('replyTo', 'content type sender');
    }

    // Transform to enhanced message format
    const enhancedMessage = {
      _id: message._id,
      conversationId: conversationId || `conv_${actualRecipientId}`,
      sender: message.sender,
      content: message.content,
      type: message.type,
      fileInfo: message.fileInfo,
      voiceInfo: message.voiceInfo,
      sessionInfo: message.sessionInfo,
      replyTo: message.replyTo,
      reactions: [],
      readBy: [],
      deliveredTo: [actualRecipientId],
      isEdited: false,
      isDeleted: false,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt
    };

    // Emit real-time message via WebSocket
    if (req.io) {
      req.io.to(`user-${actualRecipientId}`).emit('message:receive', {
        id: message._id,
        conversationId: conversationId || `conv_${actualRecipientId}`,
        senderId: req.user._id,
        receiverId: actualRecipientId,
        content: message.content,
        type: message.type,
        timestamp: message.createdAt,
        fileInfo: message.fileInfo,
        voiceInfo: message.voiceInfo,
        sessionInfo: message.sessionInfo
      });
    }

    res.status(201).json({
      status: 'success',
      message: 'Message sent successfully',
      data: {
        message: enhancedMessage
      }
    });

  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while sending message'
    });
  }
});

// @route   PUT /api/messages/:id/read
// @desc    Mark message as read
// @access  Private
router.put('/:id/read', authMiddleware, async (req, res) => {
  try {
    const message = await Message.findOne({
      _id: req.params.id,
      recipient: req.user._id
    });

    if (!message) {
      return res.status(404).json({
        status: 'error',
        message: 'Message not found'
      });
    }

    await message.markAsRead();

    res.json({
      status: 'success',
      message: 'Message marked as read'
    });

  } catch (error) {
    console.error('Mark message as read error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while marking message as read'
    });
  }
});

// @route   POST /api/messages/conversations
// @desc    Create a new conversation
// @access  Private
router.post('/conversations', [
  authMiddleware,
  body('participantId')
    .isMongoId()
    .withMessage('Invalid participant ID')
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

    const { participantId } = req.body;

    console.log('💬 Creating conversation between:', req.user._id, 'and', participantId);

    // Validate participant exists
    const participant = await User.findById(participantId).select('name avatar role');
    if (!participant) {
      return res.status(404).json({
        status: 'error',
        message: 'Participant not found'
      });
    }

    // Check if conversation already exists
    const existingMessages = await Message.findOne({
      $or: [
        { sender: req.user._id, recipient: participantId },
        { sender: participantId, recipient: req.user._id }
      ]
    });

    const conversationId = `conv_${participantId}`;

    // Create enhanced conversation object
    const conversation = {
      _id: conversationId,
      participants: [
        req.user,
        participant
      ],
      type: 'direct',
      unreadCount: 0,
      isArchived: false,
      isMuted: false,
      lastMessage: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    res.status(201).json({
      status: 'success',
      message: 'Conversation created successfully',
      data: {
        conversation
      }
    });

  } catch (error) {
    console.error('Create conversation error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while creating conversation'
    });
  }
});

// @route   PUT /api/messages/conversations/:conversationId/read
// @desc    Mark conversation as read
// @access  Private
router.put('/conversations/:conversationId/read', authMiddleware, async (req, res) => {
  try {
    const { conversationId } = req.params;
    const otherUserId = conversationId.replace('conv_', '');

    console.log('👁️ Marking conversation as read:', conversationId, 'for user:', req.user._id);

    await Message.markConversationAsRead(req.user._id, otherUserId);

    res.json({
      status: 'success',
      message: 'Conversation marked as read'
    });

  } catch (error) {
    console.error('Mark conversation as read error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while marking conversation as read'
    });
  }
});

// @route   PUT /api/messages/:messageId/edit
// @desc    Edit a message
// @access  Private
router.put('/:messageId/edit', [
  authMiddleware,
  body('content')
    .trim()
    .isLength({ min: 1, max: 2000 })
    .withMessage('Content must be between 1 and 2000 characters')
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

    const { messageId } = req.params;
    const { content } = req.body;

    const message = await Message.findOne({
      _id: messageId,
      sender: req.user._id
    });

    if (!message) {
      return res.status(404).json({
        status: 'error',
        message: 'Message not found or unauthorized'
      });
    }

    message.content = content;
    message.isEdited = true;
    message.editedAt = new Date();
    await message.save();

    await message.populate('sender recipient', 'name avatar role');

    // Transform to enhanced format
    const enhancedMessage = {
      _id: message._id,
      conversationId: `conv_${message.recipient}`,
      sender: message.sender,
      content: message.content,
      type: message.type,
      reactions: [],
      readBy: [],
      deliveredTo: [],
      isEdited: true,
      isDeleted: false,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt
    };

    res.json({
      status: 'success',
      message: 'Message edited successfully',
      data: {
        message: enhancedMessage
      }
    });

  } catch (error) {
    console.error('Edit message error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while editing message'
    });
  }
});

// @route   DELETE /api/messages/:messageId
// @desc    Delete a message
// @access  Private
router.delete('/:messageId', authMiddleware, async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findOne({
      _id: messageId,
      sender: req.user._id
    });

    if (!message) {
      return res.status(404).json({
        status: 'error',
        message: 'Message not found or unauthorized'
      });
    }

    await message.deleteOne();

    res.json({
      status: 'success',
      message: 'Message deleted successfully'
    });

  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while deleting message'
    });
  }
});

// @route   GET /api/messages/unread-count
// @desc    Get unread message count
// @access  Private
router.get('/unread-count', authMiddleware, async (req, res) => {
  try {
    const unreadCount = await Message.getUnreadCount(req.user._id);

    res.json({
      status: 'success',
      data: {
        unreadCount
      }
    });

  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching unread count'
    });
  }
});

module.exports = router;

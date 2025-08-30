const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  // Participants
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender is required']
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Recipient is required']
  },
  
  // Message Content
  content: {
    type: String,
    required: function() {
      return this.type === 'text';
    },
    maxlength: [2000, 'Message content cannot exceed 2000 characters']
  },
  
  type: {
    type: String,
    enum: ['text', 'file', 'image', 'voice', 'session-booking', 'system'],
    default: 'text'
  },
  
  // File/Media Information
  fileInfo: {
    originalName: String,
    fileName: String,
    filePath: String,
    fileSize: Number,
    mimeType: String,
    url: String
  },
  
  // Voice Message Information
  voiceInfo: {
    duration: Number, // in seconds
    filePath: String,
    url: String
  },
  
  // Session Booking Information
  sessionInfo: {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session'
    },
    title: String,
    scheduledAt: Date,
    duration: Number,
    type: String,
    status: String
  },
  
  // Message Status
  status: {
    type: String,
    enum: ['sent', 'delivered', 'read', 'failed'],
    default: 'sent'
  },
  
  // Read Receipt
  readAt: Date,
  deliveredAt: Date,
  
  // Message Metadata
  editedAt: Date,
  isEdited: {
    type: Boolean,
    default: false
  },
  
  // Reply Information
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  
  // Reactions (for future enhancement)
  reactions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    emoji: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // System Message Information
  systemInfo: {
    type: {
      type: String,
      enum: ['session-reminder', 'session-confirmed', 'session-cancelled', 'welcome-message']
    },
    data: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
messageSchema.index({ sender: 1, recipient: 1, createdAt: -1 });
messageSchema.index({ recipient: 1, status: 1, createdAt: -1 });
messageSchema.index({ createdAt: -1 });

// Virtual for conversation participants (sorted for consistency)
messageSchema.virtual('conversationId').get(function() {
  const participants = [this.sender.toString(), this.recipient.toString()].sort();
  return participants.join('-');
});

// Virtual to check if message is from today
messageSchema.virtual('isToday').get(function() {
  const today = new Date();
  const messageDate = new Date(this.createdAt);
  return today.toDateString() === messageDate.toDateString();
});

// Virtual for formatted timestamp
messageSchema.virtual('formattedTime').get(function() {
  const date = new Date(this.createdAt);
  if (this.isToday) {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit', 
      hour12: true 
    });
  } else {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    });
  }
});

// Pre-save middleware
messageSchema.pre('save', function(next) {
  // Set delivered timestamp if not already set
  if (this.isNew && !this.deliveredAt) {
    this.deliveredAt = new Date();
    this.status = 'delivered';
  }
  
  // Update edited timestamp if content is modified
  if (this.isModified('content') && !this.isNew) {
    this.editedAt = new Date();
    this.isEdited = true;
  }
  
  next();
});

// Method to mark message as read
messageSchema.methods.markAsRead = function() {
  if (this.status !== 'read') {
    this.status = 'read';
    this.readAt = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to add reaction
messageSchema.methods.addReaction = function(userId, emoji) {
  const existingReaction = this.reactions.find(
    reaction => reaction.user.toString() === userId.toString()
  );
  
  if (existingReaction) {
    existingReaction.emoji = emoji;
  } else {
    this.reactions.push({
      user: userId,
      emoji: emoji
    });
  }
  
  return this.save();
};

// Method to remove reaction
messageSchema.methods.removeReaction = function(userId) {
  this.reactions = this.reactions.filter(
    reaction => reaction.user.toString() !== userId.toString()
  );
  return this.save();
};

// Static method to get conversation between two users
messageSchema.statics.getConversation = function(user1Id, user2Id, page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  
  return this.find({
    $or: [
      { sender: user1Id, recipient: user2Id },
      { sender: user2Id, recipient: user1Id }
    ]
  })
  .populate('sender recipient', 'name avatar')
  .populate('replyTo', 'content type sender')
  .sort({ createdAt: -1 })
  .skip(skip)
  .limit(limit);
};

// Static method to get user's conversations
messageSchema.statics.getUserConversations = function(userId) {
  return this.aggregate([
    {
      $match: {
        $or: [
          { sender: new mongoose.Types.ObjectId(userId) },
          { recipient: new mongoose.Types.ObjectId(userId) }
        ]
      }
    },
    {
      $sort: { createdAt: -1 }
    },
    {
      $group: {
        _id: {
          $cond: {
            if: { $eq: ['$sender', new mongoose.Types.ObjectId(userId)] },
            then: '$recipient',
            else: '$sender'
          }
        },
        lastMessage: { $first: '$$ROOT' },
        unreadCount: {
          $sum: {
            $cond: {
              if: {
                $and: [
                  { $eq: ['$recipient', new mongoose.Types.ObjectId(userId)] },
                  { $ne: ['$status', 'read'] }
                ]
              },
              then: 1,
              else: 0
            }
          }
        }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'participant'
      }
    },
    {
      $unwind: '$participant'
    },
    {
      $project: {
        participant: {
          _id: 1,
          name: 1,
          avatar: 1,
          role: 1,
          'mentorProfile.title': 1,
          'mentorProfile.company': 1
        },
        lastMessage: 1,
        unreadCount: 1
      }
    },
    {
      $sort: { 'lastMessage.createdAt': -1 }
    }
  ]);
};

// Static method to mark conversation as read
messageSchema.statics.markConversationAsRead = function(userId, otherUserId) {
  return this.updateMany(
    {
      sender: otherUserId,
      recipient: userId,
      status: { $ne: 'read' }
    },
    {
      $set: {
        status: 'read',
        readAt: new Date()
      }
    }
  );
};

// Static method to get unread message count
messageSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({
    recipient: userId,
    status: { $ne: 'read' }
  });
};

// Static method to create system message
messageSchema.statics.createSystemMessage = function(senderId, recipientId, type, data) {
  const systemMessages = {
    'session-reminder': 'You have an upcoming session',
    'session-confirmed': 'Your session has been confirmed',
    'session-cancelled': 'Your session has been cancelled',
    'welcome-message': 'Welcome to the mentorship platform!'
  };
  
  return this.create({
    sender: senderId,
    recipient: recipientId,
    content: systemMessages[type] || 'System notification',
    type: 'system',
    systemInfo: {
      type: type,
      data: data
    }
  });
};

module.exports = mongoose.model('Message', messageSchema);

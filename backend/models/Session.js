const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({
  // Participants
  mentor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Mentor is required']
  },
  mentee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Mentee is required']
  },
  
  // Session Details
  title: {
    type: String,
    required: [true, 'Session title is required'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  type: {
    type: String,
    enum: ['career-strategy', 'interview-prep', 'code-review', 'general-mentoring', 'technical-guidance'],
    required: [true, 'Session type is required']
  },
  
  // Scheduling
  scheduledAt: {
    type: Date,
    required: [true, 'Scheduled time is required']
  },
  duration: {
    type: Number, // in minutes
    required: [true, 'Duration is required'],
    min: [15, 'Duration must be at least 15 minutes'],
    max: [240, 'Duration cannot exceed 240 minutes']
  },
  timezone: {
    type: String,
    required: [true, 'Timezone is required']
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'in-progress', 'completed', 'cancelled', 'rescheduled'],
    default: 'pending'
  },
  
  // Meeting Details
  meetingLink: {
    type: String,
    match: [/^https?:\/\/.+/, 'Please enter a valid meeting link']
  },
  meetingId: String,
  meetingPassword: String,
  meetingRoomId: String, // Unique room identifier for conference
  
  // Recording and Transcription
  recordingEnabled: {
    type: Boolean,
    default: false
  },
  recordingUrl: String,
  recordingDuration: Number, // in minutes
  transcriptionEnabled: {
    type: Boolean,
    default: false
  },
  transcriptionUrl: String,
  
  // Payment
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    default: 'INR'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'failed'],
    default: 'pending'
  },
  paymentId: String, // For payment processor integration
  
  // Session Outcome
  actualStartTime: Date,
  actualEndTime: Date,
  actualDuration: Number, // in minutes
  
  // Notes and Feedback
  menteeNotes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  mentorNotes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  sessionSummary: {
    type: String,
    maxlength: [2000, 'Summary cannot exceed 2000 characters']
  },
  
  // Ratings and Reviews
  menteeRating: {
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5']
    },
    review: {
      type: String,
      maxlength: [500, 'Review cannot exceed 500 characters']
    },
    ratedAt: Date
  },
  mentorRating: {
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5']
    },
    review: {
      type: String,
      maxlength: [500, 'Review cannot exceed 500 characters']
    },
    ratedAt: Date
  },
  
  // Resources and Materials
  resources: [{
    name: String,
    url: String,
    type: {
      type: String,
      enum: ['link', 'document', 'video', 'code', 'other']
    },
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Follow-up Actions
  followUpActions: [{
    task: String,
    assignedTo: {
      type: String,
      enum: ['mentor', 'mentee', 'both']
    },
    dueDate: Date,
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: Date
  }],
  
  // Rescheduling History
  reschedulingHistory: [{
    originalTime: Date,
    newTime: Date,
    reason: String,
    requestedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    requestedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Cancellation Details
  cancellationReason: String,
  cancelledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  cancelledAt: Date,
  refundAmount: Number
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
sessionSchema.index({ mentor: 1, scheduledAt: -1 });
sessionSchema.index({ mentee: 1, scheduledAt: -1 });
sessionSchema.index({ status: 1, scheduledAt: 1 });
sessionSchema.index({ scheduledAt: 1 });

// Virtual for session duration in hours
sessionSchema.virtual('durationInHours').get(function() {
  return this.duration / 60;
});

// Virtual for formatted price
sessionSchema.virtual('formattedPrice').get(function() {
  return `${this.currency} ${this.price}`;
});

// Virtual to check if session is upcoming
sessionSchema.virtual('isUpcoming').get(function() {
  return this.scheduledAt > new Date() && ['confirmed', 'pending'].includes(this.status);
});

// Virtual to check if session can be cancelled
sessionSchema.virtual('canBeCancelled').get(function() {
  const hoursUntilSession = (this.scheduledAt - new Date()) / (1000 * 60 * 60);
  return hoursUntilSession > 24 && ['pending', 'confirmed'].includes(this.status);
});

// Virtual to check if session can be rescheduled
sessionSchema.virtual('canBeRescheduled').get(function() {
  const hoursUntilSession = (this.scheduledAt - new Date()) / (1000 * 60 * 60);
  return hoursUntilSession > 12 && ['pending', 'confirmed'].includes(this.status);
});

// Pre-save middleware to generate meeting link
sessionSchema.pre('save', function(next) {
  if (this.isNew && !this.meetingLink) {
    // Generate a placeholder meeting link - replace with actual video service integration
    this.meetingLink = `https://meet.mentorplatform.com/session/${this._id}`;
    this.meetingId = this._id.toString().slice(-8).toUpperCase();
  }
  next();
});

// Method to update session status
sessionSchema.methods.updateStatus = function(newStatus, userId) {
  this.status = newStatus;
  
  if (newStatus === 'cancelled') {
    this.cancelledBy = userId;
    this.cancelledAt = new Date();
  }
  
  if (newStatus === 'in-progress') {
    this.actualStartTime = new Date();
  }
  
  if (newStatus === 'completed') {
    this.actualEndTime = new Date();
    if (this.actualStartTime) {
      this.actualDuration = Math.round((this.actualEndTime - this.actualStartTime) / (1000 * 60));
    }
  }
  
  return this.save();
};

// Method to add rating
sessionSchema.methods.addRating = function(rating, review, userRole) {
  if (userRole === 'mentee') {
    this.menteeRating = {
      rating,
      review,
      ratedAt: new Date()
    };
  } else if (userRole === 'mentor') {
    this.mentorRating = {
      rating,
      review,
      ratedAt: new Date()
    };
  }
  
  return this.save();
};

// Method to reschedule session
sessionSchema.methods.reschedule = function(newTime, reason, requestedBy) {
  this.reschedulingHistory.push({
    originalTime: this.scheduledAt,
    newTime: newTime,
    reason: reason,
    requestedBy: requestedBy
  });
  
  this.scheduledAt = newTime;
  this.status = 'confirmed';
  
  return this.save();
};

// Static method to get upcoming sessions for a user
sessionSchema.statics.getUpcomingSessions = function(userId, role) {
  const query = {
    [role]: userId,
    scheduledAt: { $gte: new Date() },
    status: { $in: ['pending', 'confirmed'] }
  };
  
  return this.find(query)
    .populate('mentor mentee', 'name avatar title company')
    .sort({ scheduledAt: 1 });
};

// Static method to get session statistics
sessionSchema.statics.getSessionStats = function(userId, role) {
  const matchStage = {
    [role]: new mongoose.Types.ObjectId(userId)
  };
  
  return this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalSessions: { $sum: 1 },
        completedSessions: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        cancelledSessions: {
          $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
        },
        totalEarnings: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, '$price', 0] }
        },
        averageRating: {
          $avg: role === 'mentor' ? '$menteeRating.rating' : '$mentorRating.rating'
        }
      }
    }
  ]);
};

module.exports = mongoose.model('Session', sessionSchema);

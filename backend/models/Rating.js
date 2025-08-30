const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  // Session Reference
  session: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Session',
    required: [true, 'Session is required']
  },
  
  // Rating Participants
  rater: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Rater is required']
  },
  raterRole: {
    type: String,
    enum: ['mentor', 'mentee'],
    required: [true, 'Rater role is required']
  },
  
  target: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Target user is required']
  },
  targetRole: {
    type: String,
    enum: ['mentor', 'mentee'],
    required: [true, 'Target role is required']
  },
  
  // Rating Data
  overallRating: {
    type: Number,
    required: [true, 'Overall rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  
  // Category-specific ratings
  categoryRatings: {
    // For mentors: expertise, communication, helpfulness, punctuality
    // For mentees: engagement, preparation, communication, punctuality
    expertise: { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
    helpfulness: { type: Number, min: 1, max: 5 },
    punctuality: { type: Number, min: 1, max: 5 },
    engagement: { type: Number, min: 1, max: 5 },
    preparation: { type: Number, min: 1, max: 5 }
  },
  
  // Written Review
  review: {
    type: String,
    maxlength: [500, 'Review cannot exceed 500 characters'],
    trim: true
  },
  
  // Rating Status
  isVerified: {
    type: Boolean,
    default: false
  },
  isHidden: {
    type: Boolean,
    default: false
  },
  
  // Response from rated user
  response: {
    content: {
      type: String,
      maxlength: [300, 'Response cannot exceed 300 characters']
    },
    createdAt: Date
  },
  
  // Helpful votes from other users
  helpfulVotes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Flagging system
  flags: [{
    reason: {
      type: String,
      enum: ['inappropriate', 'spam', 'fake', 'offensive']
    },
    flagger: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
ratingSchema.index({ target: 1, targetRole: 1, createdAt: -1 });
ratingSchema.index({ rater: 1, session: 1 }, { unique: true }); // One rating per user per session
ratingSchema.index({ session: 1 });
ratingSchema.index({ overallRating: 1 });

// Virtual for helpfulness score
ratingSchema.virtual('helpfulnessScore').get(function() {
  return this.helpfulVotes ? this.helpfulVotes.length : 0;
});

// Static method to calculate user's rating statistics
ratingSchema.statics.getUserStats = async function(userId, role) {
  const stats = await this.aggregate([
    {
      $match: {
        target: new mongoose.Types.ObjectId(userId),
        targetRole: role,
        isHidden: false
      }
    },
    {
      $group: {
        _id: null,
        averageRating: { $avg: '$overallRating' },
        totalRatings: { $sum: 1 },
        ratings: { $push: '$overallRating' }
      }
    }
  ]);

  if (stats.length === 0) {
    return {
      averageRating: 0,
      totalRatings: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    };
  }

  const result = stats[0];
  
  // Calculate rating distribution
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  result.ratings.forEach(rating => {
    distribution[Math.round(rating)]++;
  });

  return {
    averageRating: Math.round(result.averageRating * 10) / 10,
    totalRatings: result.totalRatings,
    ratingDistribution: distribution
  };
};

// Static method to get category averages
ratingSchema.statics.getCategoryAverages = async function(userId, role) {
  const result = await this.aggregate([
    {
      $match: {
        target: new mongoose.Types.ObjectId(userId),
        targetRole: role,
        isHidden: false
      }
    },
    {
      $group: {
        _id: null,
        avgExpertise: { $avg: '$categoryRatings.expertise' },
        avgCommunication: { $avg: '$categoryRatings.communication' },
        avgHelpfulness: { $avg: '$categoryRatings.helpfulness' },
        avgPunctuality: { $avg: '$categoryRatings.punctuality' },
        avgEngagement: { $avg: '$categoryRatings.engagement' },
        avgPreparation: { $avg: '$categoryRatings.preparation' }
      }
    }
  ]);

  return result.length > 0 ? result[0] : {};
};

// Method to check if user can rate this session
ratingSchema.statics.canUserRate = async function(userId, sessionId) {
  const Session = require('./Session');
  
  // Check if session exists and user is a participant
  const session = await Session.findById(sessionId);
  if (!session) return { canRate: false, reason: 'Session not found' };
  
  const isParticipant = session.mentor.toString() === userId || session.mentee.toString() === userId;
  if (!isParticipant) return { canRate: false, reason: 'Not a session participant' };
  
  // Check if session is completed
  if (session.status !== 'completed') return { canRate: false, reason: 'Session not completed' };
  
  // Check if user already rated this session
  const existingRating = await this.findOne({ rater: userId, session: sessionId });
  if (existingRating) return { canRate: false, reason: 'Already rated this session' };
  
  return { canRate: true };
};

// Pre-save middleware to set target role
ratingSchema.pre('save', async function(next) {
  if (this.isNew) {
    const User = require('./User');
    const target = await User.findById(this.target);
    if (target) {
      this.targetRole = target.role;
    }
  }
  next();
});

// Post-save middleware to update user's rating average
ratingSchema.post('save', async function() {
  if (this.isNew) {
    const User = require('./User');
    const stats = await this.constructor.getUserStats(this.target, this.targetRole);
    
    // Update user's rating in their profile
    await User.findByIdAndUpdate(this.target, {
      'stats.rating.average': stats.averageRating,
      'stats.rating.count': stats.totalRatings
    });
  }
});

module.exports = mongoose.model('Rating', ratingSchema);


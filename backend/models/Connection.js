const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const connectionSchema = new mongoose.Schema({
  mentee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  mentor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'cancelled'],
    default: 'pending'
  },
  requestMessage: {
    type: String,
    maxlength: 500
  },
  responseMessage: {
    type: String,
    maxlength: 500
  },
  requestedAt: {
    type: Date,
    default: Date.now
  },
  respondedAt: {
    type: Date
  },
  // Additional fields for connection management
  connectionType: {
    type: String,
    enum: ['mentorship', 'consultation', 'collaboration'],
    default: 'mentorship'
  },
  duration: {
    type: String,
    enum: ['1-month', '3-months', '6-months', 'ongoing'],
    default: 'ongoing'
  },
  goals: [{
    type: String,
    maxlength: 200
  }],
  preferredSchedule: {
    frequency: {
      type: String,
      enum: ['weekly', 'bi-weekly', 'monthly', 'as-needed'],
      default: 'weekly'
    },
    duration: {
      type: Number, // in minutes
      default: 60
    },
    timezone: String
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate requests
connectionSchema.index({ mentee: 1, mentor: 1 }, { unique: true });

// Index for faster queries
connectionSchema.index({ mentor: 1, status: 1 });
connectionSchema.index({ mentee: 1, status: 1 });
connectionSchema.index({ status: 1, requestedAt: -1 });

// Virtual for connection age
connectionSchema.virtual('connectionAge').get(function() {
  return Math.floor((Date.now() - this.requestedAt) / (1000 * 60 * 60 * 24)); // days
});

// Virtual for response time (if responded)
connectionSchema.virtual('responseTime').get(function() {
  if (!this.respondedAt) return null;
  return Math.floor((this.respondedAt - this.requestedAt) / (1000 * 60 * 60)); // hours
});

// Pre-save middleware to set respondedAt when status changes
connectionSchema.pre('save', function(next) {
  if (this.isModified('status') && this.status !== 'pending' && !this.respondedAt) {
    this.respondedAt = new Date();
  }
  next();
});

// Static methods for common queries
connectionSchema.statics.findPendingForMentor = function(mentorId) {
  return this.find({ mentor: mentorId, status: 'pending' })
    .populate('mentee', 'name email avatar bio menteeProfile')
    .sort({ requestedAt: -1 });
};

connectionSchema.statics.findAcceptedForMentor = function(mentorId) {
  return this.find({ mentor: mentorId, status: 'accepted' })
    .populate('mentee', 'name email avatar bio menteeProfile stats')
    .sort({ respondedAt: -1 });
};

connectionSchema.statics.findAcceptedForMentee = function(menteeId) {
  return this.find({ mentee: menteeId, status: 'accepted' })
    .populate('mentor', 'name email avatar bio mentorProfile stats')
    .sort({ respondedAt: -1 });
};

connectionSchema.statics.findConnectionBetween = function(menteeId, mentorId) {
  return this.findOne({ mentee: menteeId, mentor: mentorId });
};

// Instance methods
connectionSchema.methods.accept = function(responseMessage = '') {
  this.status = 'accepted';
  this.responseMessage = responseMessage;
  this.respondedAt = new Date();
  return this.save();
};

connectionSchema.methods.reject = function(responseMessage = '') {
  this.status = 'rejected';
  this.responseMessage = responseMessage;
  this.respondedAt = new Date();
  return this.save();
};

connectionSchema.methods.cancel = function() {
  this.status = 'cancelled';
  return this.save();
};

// Transform output
connectionSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret) {
    delete ret._id;
    delete ret.__v;
    return ret;
  }
});

// Add pagination plugin
connectionSchema.plugin(mongoosePaginate);

module.exports = mongoose.model('Connection', connectionSchema);

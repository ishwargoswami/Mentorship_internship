const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Information
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  
  // Role-based fields
  role: {
    type: String,
    enum: ['mentor', 'mentee'],
    required: [true, 'Role is required']
  },
  
  // Profile Information
  avatar: {
    type: String,
    default: function() {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(this.name)}&background=3b82f6&color=fff`;
    }
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot exceed 500 characters']
  },
  location: {
    type: String,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  timezone: {
    type: String,
    default: 'Asia/Kolkata'
  },
  
  // Contact Information
  phone: {
    type: String,
    match: [/^(\+91[\-\s]?)?[0]?(91)?[789]\d{9}$/, 'Please enter a valid Indian phone number']
  },
  socialLinks: {
    linkedin: String,
    github: String,
    twitter: String,
    website: String
  },
  
  // Account Status
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLoginAt: {
    type: Date
  },
  
  // Email Verification
  emailVerificationOTP: {
    type: String,
    select: false
  },
  emailVerificationOTPExpires: {
    type: Date,
    select: false
  },
  emailVerificationAttempts: {
    type: Number,
    default: 0,
    select: false
  },
  
  // Password Reset
  passwordResetToken: {
    type: String,
    select: false
  },
  passwordResetExpires: {
    type: Date,
    select: false
  },
  passwordResetAttempts: {
    type: Number,
    default: 0,
    select: false
  },
  
  // Mentor-specific fields
  mentorProfile: {
    title: {
      type: String,
      maxlength: [100, 'Title cannot exceed 100 characters']
    },
    company: {
      type: String,
      maxlength: [100, 'Company cannot exceed 100 characters']
    },
    experience: {
      type: Number,
      min: [0, 'Experience cannot be negative']
    },
    expertise: [{
      type: String,
      maxlength: [50, 'Expertise item cannot exceed 50 characters']
    }],
    languages: [{
      type: String,
      maxlength: [50, 'Language cannot exceed 50 characters']
    }],
    hourlyRate: {
      type: Number,
      min: [0, 'Hourly rate cannot be negative']
    },
    availability: {
      timezone: String,
      weeklyHours: {
        type: Number,
        min: [0, 'Weekly hours cannot be negative'],
        max: [168, 'Weekly hours cannot exceed 168']
      },
      schedule: {
        monday: { available: Boolean, startTime: String, endTime: String },
        tuesday: { available: Boolean, startTime: String, endTime: String },
        wednesday: { available: Boolean, startTime: String, endTime: String },
        thursday: { available: Boolean, startTime: String, endTime: String },
        friday: { available: Boolean, startTime: String, endTime: String },
        saturday: { available: Boolean, startTime: String, endTime: String },
        sunday: { available: Boolean, startTime: String, endTime: String }
      }
    },
    responseTime: {
      type: String,
      enum: ['< 1 hour', '< 2 hours', '< 6 hours', '< 1 day', '< 2 days'],
      default: '< 1 day'
    },
    sessionTypes: [{
      name: String,
      duration: Number, // in minutes
      price: Number,
      description: String
    }],
    // Connected mentees
    mentees: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  
  // Mentee-specific fields
  menteeProfile: {
    goals: [{
      type: String,
      maxlength: [200, 'Goal cannot exceed 200 characters']
    }],
    interests: [{
      type: String,
      maxlength: [50, 'Interest cannot exceed 50 characters']
    }],
    currentLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    },
    learningPreferences: {
      communicationStyle: {
        type: String,
        enum: ['Direct', 'Supportive', 'Collaborative', 'Structured']
      },
      sessionFrequency: {
        type: String,
        enum: ['Weekly', 'Bi-weekly', 'Monthly', 'As needed']
      },
      focusAreas: [String]
    },
    // Connected mentors
    mentors: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  
  // Statistics
  stats: {
    totalSessions: {
      type: Number,
      default: 0
    },
    rating: {
      average: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
      },
      count: {
        type: Number,
        default: 0
      }
    },
    successfulConnections: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ 'mentorProfile.expertise': 1 });
userSchema.index({ 'mentorProfile.hourlyRate': 1 });
userSchema.index({ 'stats.rating.average': -1 });
userSchema.index({ location: 1 });

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return this.name;
});

// Virtual for mentor rating display
userSchema.virtual('displayRating').get(function() {
  if (this.role === 'mentor' && this.stats.rating.count > 0) {
    return parseFloat(this.stats.rating.average.toFixed(1));
  }
  return 0;
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Update lastLoginAt on login
userSchema.methods.updateLastLogin = function() {
  this.lastLoginAt = new Date();
  return this.save({ validateBeforeSave: false });
};

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Update user rating
userSchema.methods.updateRating = function(newRating) {
  const currentTotal = this.stats.rating.average * this.stats.rating.count;
  this.stats.rating.count += 1;
  this.stats.rating.average = (currentTotal + newRating) / this.stats.rating.count;
  return this.save();
};

// Email verification methods
userSchema.methods.generateEmailVerificationOTP = function() {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.emailVerificationOTP = otp;
  this.emailVerificationOTPExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  return otp;
};

userSchema.methods.verifyEmailOTP = function(otp) {
  if (!this.emailVerificationOTP || !this.emailVerificationOTPExpires) {
    return false;
  }
  
  if (new Date() > this.emailVerificationOTPExpires) {
    return false;
  }
  
  if (this.emailVerificationOTP !== otp) {
    this.emailVerificationAttempts += 1;
    return false;
  }
  
  // OTP is valid, verify the user
  this.isVerified = true;
  this.emailVerificationOTP = undefined;
  this.emailVerificationOTPExpires = undefined;
  this.emailVerificationAttempts = 0;
  
  return true;
};

// Password reset methods
userSchema.methods.generatePasswordResetToken = function() {
  const crypto = require('crypto');
  const resetToken = crypto.randomBytes(32).toString('hex');
  
  this.passwordResetToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');
  
  this.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  
  return resetToken;
};

userSchema.methods.verifyPasswordResetToken = function(token) {
  const crypto = require('crypto');
  const hashedToken = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
  
  if (!this.passwordResetToken || !this.passwordResetExpires) {
    return false;
  }
  
  if (new Date() > this.passwordResetExpires) {
    return false;
  }
  
  return this.passwordResetToken === hashedToken;
};

userSchema.methods.resetPassword = function(newPassword) {
  this.password = newPassword;
  this.passwordResetToken = undefined;
  this.passwordResetExpires = undefined;
  this.passwordResetAttempts = 0;
  return this.save();
};

// Check if user can request new OTP/reset (rate limiting)
userSchema.methods.canRequestEmailVerification = function() {
  return this.emailVerificationAttempts < 5;
};

userSchema.methods.canRequestPasswordReset = function() {
  return this.passwordResetAttempts < 3;
};

// Get public profile (exclude sensitive information)
userSchema.methods.getPublicProfile = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.__v;
  return userObject;
};

// Get mentor listing profile (for mentor directory)
userSchema.methods.getMentorListingProfile = function() {
  if (this.role !== 'mentor') return null;
  
  return {
    _id: this._id,
    name: this.name,
    avatar: this.avatar,
    title: this.mentorProfile?.title,
    company: this.mentorProfile?.company,
    expertise: this.mentorProfile?.expertise || [],
    languages: this.mentorProfile?.languages || [],
    hourlyRate: this.mentorProfile?.hourlyRate,
    location: this.location,
    rating: this.displayRating,
    reviewCount: this.stats.rating.count,
    totalSessions: this.stats.totalSessions,
    responseTime: this.mentorProfile?.responseTime,
    bio: this.bio
  };
};

module.exports = mongoose.model('User', userSchema);

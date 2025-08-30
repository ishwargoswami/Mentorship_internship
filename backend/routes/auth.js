const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { authMiddleware, authRateLimit } = require('../middleware/auth');
const emailService = require('../services/emailService');

const router = express.Router();

// Helper function to generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Helper function to send user response
const sendUserResponse = (res, user, message = 'Success') => {
  const token = generateToken(user._id);
  
  // Update last login
  user.updateLastLogin();
  
  const userResponse = user.getPublicProfile();
  
  res.json({
    status: 'success',
    message,
    data: {
      user: userResponse,
      token,
      role: user.role
    }
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user (mentor or mentee)
// @access  Public
router.post('/register', [
  authRateLimit(3, 15 * 60 * 1000), // 3 attempts per 15 minutes
  
  // Validation middleware
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  
  body('role')
    .isIn(['mentor', 'mentee'])
    .withMessage('Role must be either mentor or mentee'),
  
  // Optional mentor fields validation
  body('mentorProfile.title')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  
  body('mentorProfile.company')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Company cannot exceed 100 characters'),
  
  body('mentorProfile.hourlyRate')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Hourly rate must be a positive number'),
  
  body('mentorProfile.expertise')
    .optional()
    .isArray()
    .withMessage('Expertise must be an array'),
    
  // Optional mentee fields validation
  body('menteeProfile.currentLevel')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Current level must be Beginner, Intermediate, or Advanced'),
    
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { 
      name, 
      email, 
      password, 
      role, 
      location, 
      bio,
      mentorProfile,
      menteeProfile 
    } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        status: 'error',
        message: 'User with this email already exists'
      });
    }

    // Create user data object
    const userData = {
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role,
      location: location?.trim(),
      bio: bio?.trim()
    };

    // Add role-specific profile data
    if (role === 'mentor' && mentorProfile) {
      userData.mentorProfile = {
        title: mentorProfile.title?.trim(),
        company: mentorProfile.company?.trim(),
        hourlyRate: mentorProfile.hourlyRate,
        expertise: mentorProfile.expertise || [],
        languages: mentorProfile.languages || ['English'],
        responseTime: mentorProfile.responseTime || '< 1 day',
        sessionTypes: mentorProfile.sessionTypes || [
          {
            name: 'Career Strategy',
            duration: 60,
            price: mentorProfile.hourlyRate || 100,
            description: 'Comprehensive career planning and guidance'
          },
          {
            name: 'Technical Interview Prep',
            duration: 90,
            price: (mentorProfile.hourlyRate || 100) * 1.5,
            description: 'Mock interviews and technical preparation'
          }
        ]
      };
    }

    if (role === 'mentee' && menteeProfile) {
      userData.menteeProfile = {
        currentLevel: menteeProfile.currentLevel || 'Beginner',
        goals: menteeProfile.goals || [],
        interests: menteeProfile.interests || [],
        learningPreferences: menteeProfile.learningPreferences || {}
      };
    }

    // Create new user (unverified)
    const user = new User(userData);
    
    // Generate and send OTP
    const otp = user.generateEmailVerificationOTP();
    await user.save();
    
    // Send verification email
    try {
      await emailService.sendVerificationOTP(user.email, user.name, otp);
      
      res.status(201).json({
        status: 'success',
        message: 'Registration initiated. Please check your email for the verification code.',
        data: {
          userId: user._id,
          email: user.email,
          requiresVerification: true
        }
      });
    } catch (emailError) {
      // If email fails, delete the user and return error
      await User.findByIdAndDelete(user._id);
      throw new Error('Failed to send verification email. Please try again.');
    }

  } catch (error) {
    console.error('Registration error:', error);
    
    // Handle specific MongoDB errors
    if (error.code === 11000) {
      return res.status(400).json({
        status: 'error',
        message: 'Email address is already registered'
      });
    }
    
    res.status(500).json({
      status: 'error',
      message: 'Server error during registration'
    });
  }
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', [
  authRateLimit(5, 15 * 60 * 1000), // 5 attempts per 15 minutes
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
    
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Find user by email and include password for comparison
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    
    if (!user) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(401).json({
        status: 'error',
        message: 'Account is deactivated. Please contact support.'
      });
    }

    // Check if email is verified
    if (!user.isVerified) {
      return res.status(401).json({
        status: 'error',
        message: 'Please verify your email address before logging in.',
        requiresVerification: true,
        userId: user._id
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Invalid email or password'
      });
    }

    // Send success response
    sendUserResponse(res, user, 'Login successful');

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error during login'
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user profile
// @access  Private
router.get('/me', authMiddleware, async (req, res) => {
  try {
    // User is already attached to req by authMiddleware
    const user = await User.findById(req.user._id)
      .populate('stats.rating')
      .lean();

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        user: user
      }
    });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching profile'
    });
  }
});

// @route   PUT /api/auth/me
// @desc    Update current user profile
// @access  Private
router.put('/me', [
  authMiddleware,
  
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Bio cannot exceed 500 characters'),
    
  body('location')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Location cannot exceed 100 characters'),
    
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const allowedUpdates = ['name', 'bio', 'location', 'avatar', 'socialLinks', 'phone', 'website', 'email'];
    const updates = {};
    
    // Only include allowed fields
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    // Handle role-specific profile updates
    if (req.user.role === 'mentor' && req.body.mentorProfile) {
      const mentorUpdates = {};
      const allowedMentorFields = [
        'title', 'company', 'expertise', 'languages', 
        'hourlyRate', 'responseTime', 'sessionTypes', 'availability'
      ];
      
      Object.keys(req.body.mentorProfile).forEach(key => {
        if (allowedMentorFields.includes(key)) {
          mentorUpdates[`mentorProfile.${key}`] = req.body.mentorProfile[key];
        }
      });
      
      Object.assign(updates, mentorUpdates);
    }

    if (req.user.role === 'mentee' && req.body.menteeProfile) {
      const menteeUpdates = {};
      const allowedMenteeFields = [
        'currentLevel', 'goals', 'interests', 'learningPreferences', 'title', 'company'
      ];
      
      Object.keys(req.body.menteeProfile).forEach(key => {
        if (allowedMenteeFields.includes(key)) {
          menteeUpdates[`menteeProfile.${key}`] = req.body.menteeProfile[key];
        }
      });
      
      Object.assign(updates, menteeUpdates);
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    res.json({
      status: 'success',
      message: 'Profile updated successfully',
      data: {
        user: user.getPublicProfile()
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while updating profile'
    });
  }
});

// @route   POST /api/auth/logout
// @desc    Logout user (client-side token removal)
// @access  Private
router.post('/logout', authMiddleware, (req, res) => {
  // Note: With JWT, logout is primarily handled client-side by removing the token
  // Here we can log the logout event or perform any server-side cleanup
  
  res.json({
    status: 'success',
    message: 'Logged out successfully'
  });
});

// @route   POST /api/auth/change-password
// @desc    Change user password
// @access  Private
router.post('/change-password', [
  authMiddleware,
  
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('New password must contain at least one lowercase letter, one uppercase letter, and one number'),
    
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await User.findById(req.user._id).select('+password');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    // Verify current password
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    
    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        status: 'error',
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.json({
      status: 'success',
      message: 'Password changed successfully'
    });

  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while changing password'
    });
  }
});

// @route   GET /api/auth/dashboard-redirect
// @desc    Get appropriate dashboard URL based on user role
// @access  Private
router.get('/dashboard-redirect', authMiddleware, (req, res) => {
  try {
    const { role } = req.user;
    
    let dashboardUrl = '/dashboard';
    let welcomeMessage = '';
    
    if (role === 'mentor') {
      dashboardUrl = '/mentor-dashboard';
      welcomeMessage = 'Welcome to your mentor dashboard! Start connecting with mentees and grow your impact.';
    } else if (role === 'mentee') {
      dashboardUrl = '/mentee-dashboard';
      welcomeMessage = 'Welcome to your learning dashboard! Find mentors and accelerate your growth.';
    }
    
    res.json({
      status: 'success',
      data: {
        redirectUrl: dashboardUrl,
        role: role,
        message: welcomeMessage,
        user: req.user
      }
    });
    
  } catch (error) {
    console.error('Dashboard redirect error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while determining dashboard redirect'
    });
  }
});

// @route   POST /api/auth/verify-email
// @desc    Verify email with OTP
// @access  Public
router.post('/verify-email', [
  authRateLimit(5, 15 * 60 * 1000), // 5 attempts per 15 minutes
  
  body('userId')
    .isMongoId()
    .withMessage('Invalid user ID'),
  
  body('otp')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('OTP must be a 6-digit number'),
    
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

    const { userId, otp } = req.body;

    // Find user with verification fields
    const user = await User.findById(userId)
      .select('+emailVerificationOTP +emailVerificationOTPExpires +emailVerificationAttempts');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        status: 'error',
        message: 'Email is already verified'
      });
    }

    // Check rate limiting
    if (!user.canRequestEmailVerification()) {
      return res.status(429).json({
        status: 'error',
        message: 'Too many verification attempts. Please request a new OTP.'
      });
    }

    // Verify OTP
    const isValid = user.verifyEmailOTP(otp);
    
    if (!isValid) {
      await user.save();
      return res.status(400).json({
        status: 'error',
        message: 'Invalid or expired OTP'
      });
    }

    await user.save();

    // Send welcome email
    try {
      await emailService.sendWelcomeEmail(user.email, user.name, user.role);
    } catch (emailError) {
      console.log('Welcome email failed, but verification succeeded');
    }

    // Generate token and log in user
    sendUserResponse(res, user, 'Email verified successfully! Welcome to MentorMe.');

  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error during email verification'
    });
  }
});

// @route   POST /api/auth/resend-verification
// @desc    Resend verification OTP
// @access  Public
router.post('/resend-verification', [
  authRateLimit(3, 15 * 60 * 1000), // 3 attempts per 15 minutes
  
  body('userId')
    .isMongoId()
    .withMessage('Invalid user ID'),
    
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

    const { userId } = req.body;

    const user = await User.findById(userId)
      .select('+emailVerificationAttempts');
    
    if (!user) {
      return res.status(404).json({
        status: 'error',
        message: 'User not found'
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        status: 'error',
        message: 'Email is already verified'
      });
    }

    if (!user.canRequestEmailVerification()) {
      return res.status(429).json({
        status: 'error',
        message: 'Too many verification requests. Please wait before requesting again.'
      });
    }

    // Generate new OTP
    const otp = user.generateEmailVerificationOTP();
    await user.save();

    // Send verification email
    await emailService.sendVerificationOTP(user.email, user.name, otp);

    res.json({
      status: 'success',
      message: 'Verification code resent successfully'
    });

  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while resending verification code'
    });
  }
});

// @route   POST /api/auth/forgot-password
// @desc    Request password reset
// @access  Public
router.post('/forgot-password', [
  authRateLimit(3, 15 * 60 * 1000), // 3 attempts per 15 minutes
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
    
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

    const { email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+passwordResetAttempts');
    
    if (!user) {
      // Don't reveal that user doesn't exist
      return res.json({
        status: 'success',
        message: 'If an account with that email exists, a password reset link has been sent.'
      });
    }

    if (!user.canRequestPasswordReset()) {
      return res.status(429).json({
        status: 'error',
        message: 'Too many password reset requests. Please wait before requesting again.'
      });
    }

    // Generate reset token
    const resetToken = user.generatePasswordResetToken();
    await user.save();

    // Send reset email
    try {
      await emailService.sendPasswordResetEmail(user.email, user.name, resetToken);
      
      res.json({
        status: 'success',
        message: 'Password reset link has been sent to your email'
      });
    } catch (emailError) {
      // Reset the token if email fails
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();
      
      throw new Error('Failed to send password reset email');
    }

  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while processing password reset request'
    });
  }
});

// @route   POST /api/auth/reset-password
// @desc    Reset password with token
// @access  Public
router.post('/reset-password', [
  authRateLimit(5, 15 * 60 * 1000), // 5 attempts per 15 minutes
  
  body('token')
    .notEmpty()
    .withMessage('Reset token is required'),
  
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase letter, one uppercase letter, and one number'),
    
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

    const { token, password } = req.body;

    // Find user with reset token fields
    const user = await User.findOne({
      passwordResetExpires: { $gt: new Date() }
    }).select('+passwordResetToken +passwordResetExpires +passwordResetAttempts');
    
    if (!user || !user.verifyPasswordResetToken(token)) {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid or expired reset token'
      });
    }

    // Reset password
    await user.resetPassword(password);

    res.json({
      status: 'success',
      message: 'Password reset successfully. You can now log in with your new password.'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while resetting password'
    });
  }
});

module.exports = router;

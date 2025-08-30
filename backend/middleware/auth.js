const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
  try {
    console.log('🔐 Auth middleware - checking authentication');
    console.log('📍 Request path:', req.path);
    console.log('🔑 Authorization header present:', !!req.header('Authorization'));
    
    // Get token from header
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No valid Authorization header');
      return res.status(401).json({
        status: 'error',
        message: 'Access denied. No valid token provided.'
      });
    }
    
    // Extract token
    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!token) {
      return res.status(401).json({
        status: 'error',
        message: 'Access denied. No token provided.'
      });
    }
    
    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from database
      const user = await User.findById(decoded.userId)
        .select('-password')
        .lean();
      
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'Token is valid but user no longer exists.'
        });
      }
      
      if (!user.isActive) {
        return res.status(401).json({
          status: 'error',
          message: 'User account is deactivated.'
        });
      }
      
      // Add user to request object
      req.user = user;
      next();
      
    } catch (jwtError) {
      if (jwtError.name === 'TokenExpiredError') {
        return res.status(401).json({
          status: 'error',
          message: 'Token has expired. Please login again.'
        });
      } else if (jwtError.name === 'JsonWebTokenError') {
        return res.status(401).json({
          status: 'error',
          message: 'Invalid token format.'
        });
      } else {
        throw jwtError;
      }
    }
    
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error during authentication.'
    });
  }
};

// Middleware to check if user has specific role
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required.'
      });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        status: 'error',
        message: `Access denied. Required role: ${roles.join(' or ')}.`
      });
    }
    
    next();
  };
};

// Middleware to check if user is mentor
const requireMentor = requireRole('mentor');

// Middleware to check if user is mentee
const requireMentee = requireRole('mentee');

// Middleware to check if user owns the resource or is admin
const requireOwnership = (resourceUserField = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        status: 'error',
        message: 'Authentication required.'
      });
    }
    
    // Get user ID from params, body, or query
    const resourceUserId = req.params[resourceUserField] || 
                          req.body[resourceUserField] || 
                          req.query[resourceUserField];
    
    if (!resourceUserId) {
      return res.status(400).json({
        status: 'error',
        message: 'Resource user ID not provided.'
      });
    }
    
    // Check if user owns the resource
    if (req.user._id.toString() !== resourceUserId.toString()) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied. You can only access your own resources.'
      });
    }
    
    next();
  };
};

// Optional auth middleware (doesn't require authentication)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          const user = await User.findById(decoded.userId)
            .select('-password')
            .lean();
          
          if (user && user.isActive) {
            req.user = user;
          }
        } catch (jwtError) {
          // Ignore JWT errors in optional auth
          console.log('Optional auth JWT error:', jwtError.message);
        }
      }
    }
    
    next();
  } catch (error) {
    console.error('Optional auth middleware error:', error);
    next(); // Continue without authentication
  }
};

// Middleware to validate session participation
const requireSessionParticipant = async (req, res, next) => {
  try {
    const sessionId = req.params.sessionId || req.params.id || req.body.sessionId;
    
    if (!sessionId) {
      return res.status(400).json({
        status: 'error',
        message: 'Session ID is required.'
      });
    }
    
    const Session = require('../models/Session');
    const session = await Session.findById(sessionId);
    
    if (!session) {
      return res.status(404).json({
        status: 'error',
        message: 'Session not found.'
      });
    }
    
    // Check if user is either mentor or mentee of the session
    const userId = req.user._id.toString();
    const isMentor = session.mentor.toString() === userId;
    const isMentee = session.mentee.toString() === userId;
    
    if (!isMentor && !isMentee) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied. You are not a participant in this session.'
      });
    }
    
    // Add session and participation info to request
    req.session = session;
    req.userRole = isMentor ? 'mentor' : 'mentee';
    
    next();
  } catch (error) {
    console.error('Session participant validation error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error during session validation.'
    });
  }
};

// Rate limiting middleware for auth endpoints
const authRateLimit = (maxAttempts = 5, windowMs = 15 * 60 * 1000) => {
  const attempts = new Map();
  
  return (req, res, next) => {
    const identifier = req.ip + (req.body.email || '');
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Clean old attempts
    for (const [key, data] of attempts.entries()) {
      if (data.timestamp < windowStart) {
        attempts.delete(key);
      }
    }
    
    // Check current attempts
    const userAttempts = attempts.get(identifier);
    
    if (userAttempts && userAttempts.count >= maxAttempts) {
      const timeRemaining = Math.ceil((userAttempts.timestamp + windowMs - now) / 1000 / 60);
      return res.status(429).json({
        status: 'error',
        message: `Too many authentication attempts. Please try again in ${timeRemaining} minutes.`
      });
    }
    
    // Record this attempt
    attempts.set(identifier, {
      count: userAttempts ? userAttempts.count + 1 : 1,
      timestamp: now
    });
    
    next();
  };
};

module.exports = {
  authMiddleware,
  requireRole,
  requireMentor,
  requireMentee,
  requireOwnership,
  optionalAuth,
  requireSessionParticipant,
  authRateLimit
};

const express = require('express');
const User = require('../models/User');
const Session = require('../models/Session');
const { optionalAuth, authMiddleware } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/mentors
// @desc    Get list of mentors with filtering and pagination
// @access  Public
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      expertise,
      minRating,
      maxPrice,
      minPrice,
      location,
      languages,
      responseTime,
      sortBy = 'rating',
      sortOrder = 'desc'
    } = req.query;
    
    // Build query
    const query = {
      role: 'mentor',
      isActive: true
    };
    
    // Text search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { 'mentorProfile.title': { $regex: search, $options: 'i' } },
        { 'mentorProfile.company': { $regex: search, $options: 'i' } },
        { 'mentorProfile.expertise': { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Expertise filter
    if (expertise) {
      const expertiseArray = Array.isArray(expertise) ? expertise : [expertise];
      query['mentorProfile.expertise'] = { $in: expertiseArray };
    }
    
    // Rating filter
    if (minRating) {
      query['stats.rating.average'] = { $gte: parseFloat(minRating) };
    }
    
    // Price filter
    if (minPrice || maxPrice) {
      query['mentorProfile.hourlyRate'] = {};
      if (minPrice) query['mentorProfile.hourlyRate'].$gte = parseFloat(minPrice);
      if (maxPrice) query['mentorProfile.hourlyRate'].$lte = parseFloat(maxPrice);
    }
    
    // Location filter
    if (location && location !== 'Remote') {
      query.location = { $regex: location, $options: 'i' };
    }
    
    // Languages filter
    if (languages) {
      const languagesArray = Array.isArray(languages) ? languages : [languages];
      query['mentorProfile.languages'] = { $in: languagesArray };
    }
    
    // Response time filter
    if (responseTime) {
      query['mentorProfile.responseTime'] = responseTime;
    }
    
    // Build sort options
    let sortOptions = {};
    switch (sortBy) {
      case 'price-low':
        sortOptions = { 'mentorProfile.hourlyRate': 1 };
        break;
      case 'price-high':
        sortOptions = { 'mentorProfile.hourlyRate': -1 };
        break;
      case 'rating':
        sortOptions = { 'stats.rating.average': -1, 'stats.rating.count': -1 };
        break;
      case 'experience':
        sortOptions = { 'mentorProfile.experience': -1 };
        break;
      case 'newest':
        sortOptions = { createdAt: -1 };
        break;
      default:
        sortOptions = { 'stats.rating.average': -1, 'stats.rating.count': -1 };
    }
    
    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Execute query
    const [mentors, totalCount] = await Promise.all([
      User.find(query)
        .select('name avatar bio location mentorProfile stats socialLinks createdAt')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      User.countDocuments(query)
    ]);
    
    // Format mentor data
    const formattedMentors = mentors.map(mentor => ({
      id: mentor._id,
      name: mentor.name,
      avatar: mentor.avatar,
      title: mentor.mentorProfile?.title,
      company: mentor.mentorProfile?.company,
      bio: mentor.bio,
      location: mentor.location,
      expertise: mentor.mentorProfile?.expertise || [],
      languages: mentor.mentorProfile?.languages || [],
      hourlyRate: mentor.mentorProfile?.hourlyRate,
      rating: mentor.stats?.rating?.average || 0,
      reviewCount: mentor.stats?.rating?.count || 0,
      totalSessions: mentor.stats?.totalSessions || 0,
      responseTime: mentor.mentorProfile?.responseTime,
      sessionTypes: mentor.mentorProfile?.sessionTypes || [],
      availableSlots: Math.floor(Math.random() * 10) + 1, // Mock available slots
      isVerified: mentor.isVerified
    }));
    
    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / parseInt(limit));
    const hasNextPage = parseInt(page) < totalPages;
    const hasPrevPage = parseInt(page) > 1;
    
    res.json({
      status: 'success',
      data: {
        mentors: formattedMentors,
        pagination: {
          currentPage: parseInt(page),
          totalPages,
          totalCount,
          hasNextPage,
          hasPrevPage,
          limit: parseInt(limit)
        },
        filters: {
          search,
          expertise,
          minRating,
          maxPrice,
          minPrice,
          location,
          languages,
          responseTime,
          sortBy,
          sortOrder
        }
      }
    });
    
  } catch (error) {
    console.error('Get mentors error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching mentors'
    });
  }
});

// @route   GET /api/mentors/:id
// @desc    Get single mentor profile
// @access  Public
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const { id } = req.params;
    
    const mentor = await User.findOne({
      _id: id,
      role: 'mentor',
      isActive: true
    }).select('-password').lean();
    
    if (!mentor) {
      return res.status(404).json({
        status: 'error',
        message: 'Mentor not found'
      });
    }
    
    // Get mentor's session statistics
    const Session = require('../models/Session');
    const sessionStats = await Session.aggregate([
      {
        $match: {
          mentor: mentor._id,
          status: 'completed'
        }
      },
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          totalHours: { $sum: { $divide: ['$actualDuration', 60] } },
          averageSessionRating: { $avg: '$menteeRating.rating' }
        }
      }
    ]);
    
    // Get recent reviews
    const recentReviews = await Session.find({
      mentor: mentor._id,
      status: 'completed',
      'menteeRating.rating': { $exists: true }
    })
    .populate('mentee', 'name avatar')
    .select('menteeRating scheduledAt mentee')
    .sort({ 'menteeRating.ratedAt': -1 })
    .limit(5)
    .lean();
    
    const stats = sessionStats[0] || {};
    
    const mentorProfile = {
      id: mentor._id,
      name: mentor.name,
      avatar: mentor.avatar,
      bio: mentor.bio,
      location: mentor.location,
      timezone: mentor.timezone,
      joinedDate: mentor.createdAt,
      isVerified: mentor.isVerified,
      socialLinks: mentor.socialLinks,
      
      // Mentor-specific fields
      title: mentor.mentorProfile?.title,
      company: mentor.mentorProfile?.company,
      experience: mentor.mentorProfile?.experience,
      expertise: mentor.mentorProfile?.expertise || [],
      languages: mentor.mentorProfile?.languages || [],
      hourlyRate: mentor.mentorProfile?.hourlyRate,
      responseTime: mentor.mentorProfile?.responseTime,
      sessionTypes: mentor.mentorProfile?.sessionTypes || [],
      availability: mentor.mentorProfile?.availability,
      
      // Statistics
      rating: mentor.stats?.rating?.average || 0,
      reviewCount: mentor.stats?.rating?.count || 0,
      totalSessions: stats.totalSessions || 0,
      totalHours: Math.round(stats.totalHours || 0),
      successRate: stats.totalSessions ? 
        Math.round((stats.totalSessions / (stats.totalSessions + 1)) * 100) : 0,
      
      // Recent reviews
      recentReviews: recentReviews.map(review => ({
        rating: review.menteeRating.rating,
        review: review.menteeRating.review,
        date: review.menteeRating.ratedAt || review.scheduledAt,
        mentee: {
          name: review.mentee?.name,
          avatar: review.mentee?.avatar
        }
      }))
    };
    
    res.json({
      status: 'success',
      data: {
        mentor: mentorProfile
      }
    });
    
  } catch (error) {
    console.error('Get mentor profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching mentor profile'
    });
  }
});

// @route   GET /api/mentors/featured
// @desc    Get featured mentors
// @access  Public
router.get('/featured/list', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;
    
    const featuredMentors = await User.find({
      role: 'mentor',
      isActive: true,
      'stats.rating.average': { $gte: 4.5 },
      'stats.rating.count': { $gte: 5 }
    })
    .select('name avatar bio location mentorProfile stats')
    .sort({ 
      'stats.rating.average': -1, 
      'stats.rating.count': -1,
      'stats.totalSessions': -1 
    })
    .limit(limit)
    .lean();
    
    const formattedMentors = featuredMentors.map(mentor => ({
      id: mentor._id,
      name: mentor.name,
      avatar: mentor.avatar,
      title: mentor.mentorProfile?.title,
      company: mentor.mentorProfile?.company,
      bio: mentor.bio,
      location: mentor.location,
      expertise: mentor.mentorProfile?.expertise?.slice(0, 3) || [],
      hourlyRate: mentor.mentorProfile?.hourlyRate,
      rating: mentor.stats?.rating?.average || 0,
      reviewCount: mentor.stats?.rating?.count || 0,
      totalSessions: mentor.stats?.totalSessions || 0
    }));
    
    res.json({
      status: 'success',
      data: {
        mentors: formattedMentors,
        total: formattedMentors.length
      }
    });
    
  } catch (error) {
    console.error('Get featured mentors error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching featured mentors'
    });
  }
});

// @route   GET /api/mentors/:mentorId/availability
// @desc    Get mentor availability
// @access  Public
router.get('/:mentorId/availability', optionalAuth, async (req, res) => {
  try {
    const { mentorId } = req.params;
    const { startDate, endDate } = req.query;

    // Check if mentor exists and is active
    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== 'mentor' || !mentor.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Mentor not found or not available'
      });
    }

    // Parse date range
    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days from now

    // Get existing sessions for this mentor in the date range
    const existingSessions = await Session.find({
      mentor: mentorId,
      scheduledAt: {
        $gte: start,
        $lte: end
      },
      status: { $in: ['pending', 'confirmed', 'in-progress'] }
    });

    // Generate availability for each day
    const availability = [];
    const currentDate = new Date(start);
    
    while (currentDate <= end) {
      const dayAvailability = {
        date: currentDate.toISOString(),
        slots: []
      };

      // Generate time slots for the day (9 AM to 6 PM, 1.5 hour intervals)
      const timeSlots = ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30'];
      
      timeSlots.forEach(time => {
        const [hours, minutes] = time.split(':').map(Number);
        const slotStart = new Date(currentDate);
        slotStart.setUTCHours(hours, minutes, 0, 0);
        
        const slotEnd = new Date(slotStart);
        slotEnd.setMinutes(slotEnd.getMinutes() + 90); // 1.5 hour sessions

        // Check if this slot conflicts with existing sessions
        const hasConflict = existingSessions.some(session => {
          const sessionStart = new Date(session.scheduledAt);
          const sessionEnd = new Date(sessionStart.getTime() + (session.duration * 60 * 1000));
          
          return (slotStart < sessionEnd && slotEnd > sessionStart);
        });

        // Only show slots that are in the future
        const isInFuture = slotStart > new Date();

        dayAvailability.slots.push({
          startTime: slotStart.toISOString(),
          endTime: slotEnd.toISOString(),
          isAvailable: isInFuture && !hasConflict,
          price: mentor.mentorProfile?.hourlyRate || 100
        });
      });

      availability.push(dayAvailability);
      currentDate.setDate(currentDate.getDate() + 1);
    }

    res.json({
      status: 'success',
      data: {
        availability
      }
    });
  } catch (error) {
    console.error('Error fetching mentor availability:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to fetch availability'
    });
  }
});

// @route   POST /api/mentors/:mentorId/book-session
// @desc    Book a session with a mentor
// @access  Private
router.post('/:mentorId/book-session', authMiddleware, async (req, res) => {
  try {
    const { mentorId } = req.params;
    const { sessionType, date, duration, notes } = req.body;

    console.log('📅 Session booking request:', {
      mentorId,
      sessionType,
      date,
      duration,
      notes: notes?.substring(0, 50) + (notes?.length > 50 ? '...' : '')
    });

    // Check if mentor exists and is active
    const mentor = await User.findById(mentorId);
    if (!mentor || mentor.role !== 'mentor' || !mentor.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Mentor not found or not available'
      });
    }



    // Validate scheduling time (must be in future)
    const sessionDate = new Date(date);
    if (sessionDate <= new Date()) {
      return res.status(400).json({
        status: 'error',
        message: 'Session must be scheduled for a future date'
      });
    }

    // Check for scheduling conflicts
    const conflictingSession = await Session.findOne({
      mentor: mentorId,
      scheduledAt: {
        $gte: new Date(sessionDate.getTime() - (duration * 60 * 1000)),
        $lte: new Date(sessionDate.getTime() + (duration * 60 * 1000))
      },
      status: { $in: ['pending', 'confirmed', 'in-progress'] }
    });

    if (conflictingSession) {
      return res.status(409).json({
        status: 'error',
        message: 'Time slot is not available. Please choose a different time.'
      });
    }

    // Create the session in the database
    const sessionTypeKey = sessionType.toLowerCase().replace(/\s+/g, '-');
    
    // Map common session types to valid enum values
    const sessionTypeMap = {
      'general-mentoring': 'general-mentoring',
      'career-strategy': 'career-strategy',
      'career-guidance': 'career-strategy', // Map career guidance to career strategy
      'interview-prep': 'interview-prep',
      'interview-preparation': 'interview-prep',
      'code-review': 'code-review',
      'technical-guidance': 'technical-guidance',
      'technical-help': 'technical-guidance',
      'mentoring': 'general-mentoring'
    };
    
    const validSessionType = sessionTypeMap[sessionTypeKey] || 'general-mentoring';
    
    console.log('📝 Session creation data:', {
      mentor: mentorId,
      mentee: req.user._id,
      type: validSessionType,
      scheduledAt: sessionDate,
      duration: duration,
      price: mentor.mentorProfile?.hourlyRate || 100,
      mentorProfile: mentor.mentorProfile,
      sessionTypeOriginal: sessionType,
      sessionTypeKey: sessionTypeKey,
      validSessionType: validSessionType
    });

    const newSession = new Session({
      mentor: mentorId,
      mentee: req.user._id,
      title: `${sessionType} Session`,
      description: notes || `${sessionType} session with ${mentor.name}`,
      type: validSessionType,
      scheduledAt: sessionDate,
      duration: duration,
      timezone: 'UTC', // Default timezone, should be passed from frontend
      status: 'pending',
      price: mentor.mentorProfile?.hourlyRate || 100, // Use mentor's rate
      currency: 'USD',
      paymentStatus: 'pending',
      menteeNotes: notes
    });

    await newSession.save();

    // Populate the session with user details
    await newSession.populate('mentor mentee', 'name avatar email mentorProfile.title mentorProfile.company');
    
    const sessionData = {
      _id: newSession._id,
      mentor: {
        _id: newSession.mentor._id,
        name: newSession.mentor.name,
        avatar: newSession.mentor.avatar,
        title: newSession.mentor.mentorProfile?.title || 'Mentor'
      },
      mentee: {
        _id: newSession.mentee._id,
        name: newSession.mentee.name,
        avatar: newSession.mentee.avatar
      },
      sessionType: newSession.type,
      scheduledAt: newSession.scheduledAt,
      duration: newSession.duration,
      notes: notes || '',
      status: 'scheduled',
      price: mentor.mentorProfile?.hourlyRate || 50,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log('✅ Session booking successful:', newSession._id);

    res.status(201).json({
      status: 'success',
      message: 'Session booked successfully',
      data: {
        session: sessionData
      }
    });

  } catch (error) {
    console.error('❌ Session booking error:', error);
    
    // Handle specific validation errors
    if (error.name === 'ValidationError') {
      const validationErrors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: validationErrors
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(409).json({
        status: 'error',
        message: 'Session conflict detected'
      });
    }
    
    res.status(500).json({
      status: 'error',
      message: 'Failed to book session',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;

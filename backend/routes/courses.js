const express = require('express');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Sample courses data
const sampleCourses = [
  {
    _id: 'course_1',
    title: 'Advanced React Patterns',
    description: 'Master advanced React patterns and best practices for scalable applications',
    instructor: 'Sarah Kim',
    instructorAvatar: 'https://ui-avatars.com/api/?name=Sarah+Kim&background=3b82f6&color=fff',
    duration: '8 hours',
    level: 'Advanced',
    rating: 4.9,
    reviewCount: 342,
    price: 89,
    originalPrice: 129,
    discount: 31,
    thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400',
    tags: ['React', 'JavaScript', 'Frontend'],
    category: 'Web Development',
    studentsEnrolled: 2450,
    lastUpdated: '2024-01-15',
    isPremium: true,
    isRecommended: true,
    chapters: [
      { id: 1, title: 'Higher-Order Components', duration: '45 min' },
      { id: 2, title: 'Render Props Pattern', duration: '50 min' },
      { id: 3, title: 'Custom Hooks', duration: '60 min' }
    ]
  },
  {
    _id: 'course_2',
    title: 'Machine Learning Fundamentals',
    description: 'Learn the basics of machine learning with Python and scikit-learn',
    instructor: 'Dr. Priya Patel',
    instructorAvatar: 'https://ui-avatars.com/api/?name=Priya+Patel&background=10b981&color=fff',
    duration: '12 hours',
    level: 'Intermediate',
    rating: 4.8,
    reviewCount: 567,
    price: 0,
    originalPrice: 0,
    discount: 0,
    thumbnail: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=400',
    tags: ['Python', 'Machine Learning', 'Data Science'],
    category: 'Data Science',
    studentsEnrolled: 3200,
    lastUpdated: '2024-01-20',
    isPremium: false,
    isRecommended: true,
    chapters: [
      { id: 1, title: 'Introduction to ML', duration: '30 min' },
      { id: 2, title: 'Supervised Learning', duration: '90 min' },
      { id: 3, title: 'Unsupervised Learning', duration: '75 min' }
    ]
  },
  {
    _id: 'course_3',
    title: 'Digital Marketing Strategy',
    description: 'Complete guide to creating and executing digital marketing campaigns',
    instructor: 'Michael Rodriguez',
    instructorAvatar: 'https://ui-avatars.com/api/?name=Michael+Rodriguez&background=f59e0b&color=fff',
    duration: '6 hours',
    level: 'Beginner',
    rating: 4.7,
    reviewCount: 189,
    price: 49,
    originalPrice: 79,
    discount: 38,
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
    tags: ['Marketing', 'SEO', 'Social Media'],
    category: 'Marketing',
    studentsEnrolled: 1580,
    lastUpdated: '2024-01-10',
    isPremium: true,
    isRecommended: false,
    chapters: [
      { id: 1, title: 'Marketing Fundamentals', duration: '40 min' },
      { id: 2, title: 'SEO Basics', duration: '60 min' },
      { id: 3, title: 'Social Media Marketing', duration: '55 min' }
    ]
  },
  {
    _id: 'course_4',
    title: 'UI/UX Design Principles',
    description: 'Learn design thinking and create beautiful user experiences',
    instructor: 'Emily Chen',
    instructorAvatar: 'https://ui-avatars.com/api/?name=Emily+Chen&background=8b5cf6&color=fff',
    duration: '10 hours',
    level: 'Intermediate',
    rating: 4.9,
    reviewCount: 423,
    price: 69,
    originalPrice: 99,
    discount: 30,
    thumbnail: 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=400',
    tags: ['Design', 'UI', 'UX', 'Figma'],
    category: 'Design',
    studentsEnrolled: 1920,
    lastUpdated: '2024-01-18',
    isPremium: true,
    isRecommended: true,
    chapters: [
      { id: 1, title: 'Design Thinking Process', duration: '45 min' },
      { id: 2, title: 'User Research Methods', duration: '70 min' },
      { id: 3, title: 'Prototyping in Figma', duration: '85 min' }
    ]
  },
  {
    _id: 'course_5',
    title: 'Node.js Backend Development',
    description: 'Build scalable backend applications with Node.js and Express',
    instructor: 'James Wilson',
    instructorAvatar: 'https://ui-avatars.com/api/?name=James+Wilson&background=ef4444&color=fff',
    duration: '14 hours',
    level: 'Intermediate',
    rating: 4.8,
    reviewCount: 312,
    price: 79,
    originalPrice: 119,
    discount: 34,
    thumbnail: 'https://images.unsplash.com/photo-1627398242454-45a1465c2479?w=400',
    tags: ['Node.js', 'Express', 'Backend', 'API'],
    category: 'Web Development',
    studentsEnrolled: 2100,
    lastUpdated: '2024-01-12',
    isPremium: true,
    isRecommended: false,
    chapters: [
      { id: 1, title: 'Node.js Fundamentals', duration: '60 min' },
      { id: 2, title: 'Express Framework', duration: '90 min' },
      { id: 3, title: 'Database Integration', duration: '75 min' }
    ]
  },
  {
    _id: 'course_6',
    title: 'Product Management Essentials',
    description: 'Learn product strategy, roadmapping, and stakeholder management',
    instructor: 'Lisa Park',
    instructorAvatar: 'https://ui-avatars.com/api/?name=Lisa+Park&background=06b6d4&color=fff',
    duration: '9 hours',
    level: 'Beginner',
    rating: 4.6,
    reviewCount: 267,
    price: 59,
    originalPrice: 89,
    discount: 34,
    thumbnail: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=400',
    tags: ['Product Management', 'Strategy', 'Leadership'],
    category: 'Business',
    studentsEnrolled: 1340,
    lastUpdated: '2024-01-08',
    isPremium: true,
    isRecommended: true,
    chapters: [
      { id: 1, title: 'Product Strategy', duration: '55 min' },
      { id: 2, title: 'User Research', duration: '65 min' },
      { id: 3, title: 'Roadmap Planning', duration: '70 min' }
    ]
  }
];

// @route   GET /api/courses/recommended
// @desc    Get recommended courses for user
// @access  Private
router.get('/recommended', authMiddleware, async (req, res) => {
  try {
    const { limit = 6 } = req.query;
    const userId = req.user._id;
    const userRole = req.user.role;
    
    // Get user interests for personalization
    let userInterests = [];
    if (userRole === 'mentee' && req.user.menteeProfile?.interests) {
      userInterests = req.user.menteeProfile.interests;
    } else if (userRole === 'mentor' && req.user.mentorProfile?.expertise) {
      userInterests = req.user.mentorProfile.expertise;
    }

    let recommendedCourses = [...sampleCourses];

    // Personalize recommendations based on user interests
    if (userInterests.length > 0) {
      recommendedCourses = recommendedCourses.map(course => {
        const matchingTags = course.tags.filter(tag => 
          userInterests.some(interest => 
            tag.toLowerCase().includes(interest.toLowerCase()) ||
            interest.toLowerCase().includes(tag.toLowerCase())
          )
        );
        
        return {
          ...course,
          relevanceScore: matchingTags.length * 10 + course.rating * 5,
          matchingTags
        };
      });

      // Sort by relevance score
      recommendedCourses.sort((a, b) => b.relevanceScore - a.relevanceScore);
    } else {
      // Default sorting by rating and recommendation status
      recommendedCourses.sort((a, b) => {
        if (a.isRecommended && !b.isRecommended) return -1;
        if (!a.isRecommended && b.isRecommended) return 1;
        return b.rating - a.rating;
      });
    }

    // Apply limit
    recommendedCourses = recommendedCourses.slice(0, parseInt(limit));

    res.json({
      status: 'success',
      data: {
        courses: recommendedCourses,
        total: recommendedCourses.length,
        personalized: userInterests.length > 0
      }
    });

  } catch (error) {
    console.error('Get recommended courses error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching recommended courses'
    });
  }
});

// @route   GET /api/courses
// @desc    Get courses with filtering and search
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { 
      search, 
      category, 
      level, 
      price, 
      rating, 
      sort = 'popular',
      page = 1, 
      limit = 12 
    } = req.query;

    let filteredCourses = [...sampleCourses];

    // Apply filters
    if (search) {
      const searchLower = search.toLowerCase();
      filteredCourses = filteredCourses.filter(course => 
        course.title.toLowerCase().includes(searchLower) ||
        course.description.toLowerCase().includes(searchLower) ||
        course.tags.some(tag => tag.toLowerCase().includes(searchLower)) ||
        course.instructor.toLowerCase().includes(searchLower)
      );
    }

    if (category) {
      filteredCourses = filteredCourses.filter(course => 
        course.category.toLowerCase() === category.toLowerCase()
      );
    }

    if (level) {
      filteredCourses = filteredCourses.filter(course => 
        course.level.toLowerCase() === level.toLowerCase()
      );
    }

    if (price) {
      if (price === 'free') {
        filteredCourses = filteredCourses.filter(course => course.price === 0);
      } else if (price === 'paid') {
        filteredCourses = filteredCourses.filter(course => course.price > 0);
      }
    }

    if (rating) {
      const minRating = parseFloat(rating);
      filteredCourses = filteredCourses.filter(course => course.rating >= minRating);
    }

    // Apply sorting
    switch (sort) {
      case 'newest':
        filteredCourses.sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated));
        break;
      case 'rating':
        filteredCourses.sort((a, b) => b.rating - a.rating);
        break;
      case 'price_low':
        filteredCourses.sort((a, b) => a.price - b.price);
        break;
      case 'price_high':
        filteredCourses.sort((a, b) => b.price - a.price);
        break;
      case 'popular':
      default:
        filteredCourses.sort((a, b) => b.studentsEnrolled - a.studentsEnrolled);
        break;
    }

    // Apply pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginatedCourses = filteredCourses.slice(skip, skip + parseInt(limit));

    res.json({
      status: 'success',
      data: {
        courses: paginatedCourses,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(filteredCourses.length / parseInt(limit)),
          totalCount: filteredCourses.length,
          hasNextPage: skip + paginatedCourses.length < filteredCourses.length,
          hasPrevPage: parseInt(page) > 1,
          limit: parseInt(limit)
        },
        filters: {
          search, category, level, price, rating, sort
        }
      }
    });

  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching courses'
    });
  }
});

// @route   GET /api/courses/:id
// @desc    Get specific course details
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const courseId = req.params.id;
    const course = sampleCourses.find(course => course._id === courseId);
    
    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    // Add additional details for full course view
    const courseDetails = {
      ...course,
      prerequisites: ['Basic programming knowledge', 'Familiarity with web development'],
      outcomes: [
        'Master advanced concepts',
        'Build real-world projects',
        'Get industry-ready skills'
      ],
      certificate: true,
      accessDuration: 'Lifetime',
      language: 'English',
      hasSubtitles: true,
      downloadable: true
    };

    res.json({
      status: 'success',
      data: {
        course: courseDetails
      }
    });

  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching course'
    });
  }
});

// @route   GET /api/courses/categories
// @desc    Get course categories
// @access  Private
router.get('/categories', authMiddleware, async (req, res) => {
  try {
    const categories = [
      {
        id: 'web-development',
        name: 'Web Development',
        description: 'Frontend and backend web development',
        courseCount: 25,
        icon: 'code',
        color: '#3b82f6'
      },
      {
        id: 'data-science',
        name: 'Data Science',
        description: 'Data analysis and machine learning',
        courseCount: 18,
        icon: 'chart-bar',
        color: '#10b981'
      },
      {
        id: 'design',
        name: 'Design',
        description: 'UI/UX and graphic design',
        courseCount: 15,
        icon: 'color-swatch',
        color: '#8b5cf6'
      },
      {
        id: 'marketing',
        name: 'Marketing',
        description: 'Digital marketing and growth',
        courseCount: 12,
        icon: 'megaphone',
        color: '#f59e0b'
      },
      {
        id: 'business',
        name: 'Business',
        description: 'Business strategy and management',
        courseCount: 10,
        icon: 'briefcase',
        color: '#ef4444'
      },
      {
        id: 'technology',
        name: 'Technology',
        description: 'Cloud, DevOps, and infrastructure',
        courseCount: 14,
        icon: 'cpu-chip',
        color: '#06b6d4'
      }
    ];

    res.json({
      status: 'success',
      data: {
        categories
      }
    });

  } catch (error) {
    console.error('Get course categories error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching course categories'
    });
  }
});

// @route   POST /api/courses/:id/enroll
// @desc    Enroll in a course
// @access  Private
router.post('/:id/enroll', authMiddleware, async (req, res) => {
  try {
    const courseId = req.params.id;
    const userId = req.user._id;
    
    const course = sampleCourses.find(course => course._id === courseId);
    
    if (!course) {
      return res.status(404).json({
        status: 'error',
        message: 'Course not found'
      });
    }

    // For demo purposes, just return enrollment success
    const enrollment = {
      _id: `enrollment_${Date.now()}`,
      userId,
      courseId,
      enrolledAt: new Date(),
      progress: 0,
      completedChapters: [],
      status: 'active'
    };

    res.json({
      status: 'success',
      message: 'Successfully enrolled in course',
      data: {
        enrollment,
        course: {
          _id: course._id,
          title: course.title,
          instructor: course.instructor
        }
      }
    });

  } catch (error) {
    console.error('Enroll in course error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while enrolling in course'
    });
  }
});

module.exports = router;

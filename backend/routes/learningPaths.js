const express = require('express');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Sample learning paths data
const sampleLearningPaths = [
  {
    _id: 'path_1',
    title: 'Full-Stack Web Development',
    description: 'Complete path from beginner to advanced full-stack developer',
    level: 'Beginner to Advanced',
    duration: '6 months',
    totalLessons: 24,
    completedLessons: 0,
    progress: 0,
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB'],
    rating: 4.8,
    studentsEnrolled: 1250,
    instructor: 'Tech Academy',
    thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400',
    lessons: [
      { id: 1, title: 'HTML Fundamentals', duration: '2 hours', completed: false },
      { id: 2, title: 'CSS Styling', duration: '3 hours', completed: false },
      { id: 3, title: 'JavaScript Basics', duration: '4 hours', completed: false }
    ]
  },
  {
    _id: 'path_2',
    title: 'Data Science Fundamentals',
    description: 'Learn data analysis, machine learning, and visualization',
    level: 'Intermediate',
    duration: '4 months',
    totalLessons: 18,
    completedLessons: 0,
    progress: 0,
    skills: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Scikit-learn'],
    rating: 4.9,
    studentsEnrolled: 890,
    instructor: 'Data Science Institute',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400',
    lessons: [
      { id: 1, title: 'Python for Data Science', duration: '3 hours', completed: false },
      { id: 2, title: 'Data Analysis with Pandas', duration: '4 hours', completed: false },
      { id: 3, title: 'Data Visualization', duration: '3 hours', completed: false }
    ]
  },
  {
    _id: 'path_3',
    title: 'Digital Marketing Mastery',
    description: 'Complete guide to modern digital marketing strategies',
    level: 'Beginner',
    duration: '3 months',
    totalLessons: 15,
    completedLessons: 0,
    progress: 0,
    skills: ['SEO', 'Social Media', 'Content Marketing', 'Google Ads', 'Analytics'],
    rating: 4.7,
    studentsEnrolled: 2100,
    instructor: 'Marketing Pro',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400',
    lessons: [
      { id: 1, title: 'Digital Marketing Basics', duration: '2 hours', completed: false },
      { id: 2, title: 'SEO Fundamentals', duration: '3 hours', completed: false },
      { id: 3, title: 'Social Media Strategy', duration: '2.5 hours', completed: false }
    ]
  }
];

// @route   GET /api/learning-paths
// @desc    Get available learning paths
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { category, level, search, limit = 10 } = req.query;
    
    let filteredPaths = [...sampleLearningPaths];
    
    // Apply filters
    if (category) {
      // Filter by category (simplified)
      filteredPaths = filteredPaths.filter(path => 
        path.skills.some(skill => skill.toLowerCase().includes(category.toLowerCase()))
      );
    }
    
    if (level) {
      filteredPaths = filteredPaths.filter(path => 
        path.level.toLowerCase().includes(level.toLowerCase())
      );
    }
    
    if (search) {
      filteredPaths = filteredPaths.filter(path => 
        path.title.toLowerCase().includes(search.toLowerCase()) ||
        path.description.toLowerCase().includes(search.toLowerCase()) ||
        path.skills.some(skill => skill.toLowerCase().includes(search.toLowerCase()))
      );
    }
    
    // Apply limit
    filteredPaths = filteredPaths.slice(0, parseInt(limit));

    res.json({
      status: 'success',
      data: {
        learningPaths: filteredPaths,
        total: filteredPaths.length
      }
    });

  } catch (error) {
    console.error('Get learning paths error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching learning paths'
    });
  }
});

// @route   GET /api/learning-paths/:id
// @desc    Get specific learning path details
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const pathId = req.params.id;
    const learningPath = sampleLearningPaths.find(path => path._id === pathId);
    
    if (!learningPath) {
      return res.status(404).json({
        status: 'error',
        message: 'Learning path not found'
      });
    }

    res.json({
      status: 'success',
      data: {
        learningPath
      }
    });

  } catch (error) {
    console.error('Get learning path error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching learning path'
    });
  }
});

// @route   POST /api/learning-paths/:id/enroll
// @desc    Enroll in a learning path
// @access  Private
router.post('/:id/enroll', authMiddleware, async (req, res) => {
  try {
    const pathId = req.params.id;
    const userId = req.user._id;
    
    const learningPath = sampleLearningPaths.find(path => path._id === pathId);
    
    if (!learningPath) {
      return res.status(404).json({
        status: 'error',
        message: 'Learning path not found'
      });
    }

    // For demo purposes, just return enrollment success
    // In a real app, you'd save enrollment to database
    const enrollment = {
      _id: `enrollment_${Date.now()}`,
      userId,
      learningPathId: pathId,
      enrolledAt: new Date(),
      progress: 0,
      completedLessons: [],
      status: 'active'
    };

    res.json({
      status: 'success',
      message: 'Successfully enrolled in learning path',
      data: {
        enrollment
      }
    });

  } catch (error) {
    console.error('Enroll in learning path error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while enrolling in learning path'
    });
  }
});

// @route   PUT /api/learning-paths/:pathId/lessons/:lessonId/progress
// @desc    Update lesson progress
// @access  Private
router.put('/:pathId/lessons/:lessonId/progress', authMiddleware, async (req, res) => {
  try {
    const { pathId, lessonId } = req.params;
    const { progress } = req.body;
    const userId = req.user._id;

    // Validate progress value
    if (typeof progress !== 'number' || progress < 0 || progress > 100) {
      return res.status(400).json({
        status: 'error',
        message: 'Progress must be a number between 0 and 100'
      });
    }

    // For demo purposes, just return success
    // In a real app, you'd update the progress in database
    res.json({
      status: 'success',
      message: 'Lesson progress updated successfully',
      data: {
        pathId,
        lessonId,
        progress,
        updatedAt: new Date()
      }
    });

  } catch (error) {
    console.error('Update lesson progress error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while updating lesson progress'
    });
  }
});

// @route   GET /api/learning-paths/user/enrolled
// @desc    Get user's enrolled learning paths
// @access  Private
router.get('/user/enrolled', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // For demo purposes, return sample enrolled paths with progress
    // In a real app, you'd fetch from enrollments collection
    const enrolledPaths = sampleLearningPaths.slice(0, 2).map(path => ({
      ...path,
      enrolledAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
      progress: Math.floor(Math.random() * 80) + 10,
      completedLessons: Math.floor(Math.random() * path.totalLessons * 0.5)
    }));

    res.json({
      status: 'success',
      data: {
        enrolledPaths,
        total: enrolledPaths.length
      }
    });

  } catch (error) {
    console.error('Get enrolled learning paths error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching enrolled learning paths'
    });
  }
});

// @route   GET /api/learning-paths/categories
// @desc    Get learning path categories
// @access  Private
router.get('/categories', authMiddleware, async (req, res) => {
  try {
    const categories = [
      {
        id: 'web-development',
        name: 'Web Development',
        description: 'Frontend and backend web development',
        pathCount: 15,
        icon: 'code'
      },
      {
        id: 'data-science',
        name: 'Data Science',
        description: 'Data analysis and machine learning',
        pathCount: 8,
        icon: 'chart'
      },
      {
        id: 'digital-marketing',
        name: 'Digital Marketing',
        description: 'Online marketing and growth strategies',
        pathCount: 12,
        icon: 'megaphone'
      },
      {
        id: 'design',
        name: 'Design',
        description: 'UI/UX and graphic design',
        pathCount: 10,
        icon: 'palette'
      },
      {
        id: 'business',
        name: 'Business',
        description: 'Business strategy and management',
        pathCount: 7,
        icon: 'briefcase'
      }
    ];

    res.json({
      status: 'success',
      data: {
        categories
      }
    });

  } catch (error) {
    console.error('Get learning path categories error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching categories'
    });
  }
});

module.exports = router;

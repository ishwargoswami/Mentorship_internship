const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = 'uploads/';
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const extension = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, extension);
    cb(null, `${baseName}-${uniqueSuffix}${extension}`);
  }
});

// File filter function
const fileFilter = (req, file, cb) => {
  // Allowed file types
  const allowedTypes = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/gif': 'gif',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'text/plain': 'txt',
    'application/zip': 'zip',
    'audio/mpeg': 'mp3',
    'audio/wav': 'wav',
    'video/mp4': 'mp4',
    'video/mpeg': 'mpeg'
  };

  if (allowedTypes[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not supported`), false);
  }
};

// Configure multer with size limits
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
    files: 5 // Maximum 5 files per upload
  }
});

// @route   POST /api/upload/message-attachment
// @desc    Upload file attachment for messages
// @access  Private
router.post('/message-attachment', authMiddleware, (req, res) => {
  upload.single('attachment')(req, res, async (err) => {
    try {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            status: 'error',
            message: 'File size too large. Maximum size is 50MB.'
          });
        }
        return res.status(400).json({
          status: 'error',
          message: `Upload error: ${err.message}`
        });
      } else if (err) {
        return res.status(400).json({
          status: 'error',
          message: err.message
        });
      }

      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          message: 'No file uploaded'
        });
      }

      // Get file info
      const file = req.file;
      const fileUrl = `/uploads/${file.filename}`;
      
      // Determine file category
      let category = 'document';
      if (file.mimetype.startsWith('image/')) {
        category = 'image';
      } else if (file.mimetype.startsWith('audio/')) {
        category = 'audio';
      } else if (file.mimetype.startsWith('video/')) {
        category = 'video';
      }

      res.json({
        status: 'success',
        data: {
          file: {
            id: file.filename,
            originalName: file.originalname,
            filename: file.filename,
            size: file.size,
            mimeType: file.mimetype,
            category,
            url: fileUrl,
            uploadedAt: new Date(),
            uploadedBy: req.user._id
          }
        }
      });

    } catch (error) {
      console.error('File upload error:', error);
      res.status(500).json({
        status: 'error',
        message: 'Server error during file upload'
      });
    }
  });
});

// @route   POST /api/upload/multiple
// @desc    Upload multiple files
// @access  Private
router.post('/multiple', authMiddleware, (req, res) => {
  upload.array('files', 5)(req, res, async (err) => {
    try {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            status: 'error',
            message: 'One or more files exceed the 50MB size limit.'
          });
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return res.status(400).json({
            status: 'error',
            message: 'Too many files. Maximum 5 files allowed.'
          });
        }
        return res.status(400).json({
          status: 'error',
          message: `Upload error: ${err.message}`
        });
      } else if (err) {
        return res.status(400).json({
          status: 'error',
          message: err.message
        });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          status: 'error',
          message: 'No files uploaded'
        });
      }

      const uploadedFiles = req.files.map(file => {
        let category = 'document';
        if (file.mimetype.startsWith('image/')) {
          category = 'image';
        } else if (file.mimetype.startsWith('audio/')) {
          category = 'audio';
        } else if (file.mimetype.startsWith('video/')) {
          category = 'video';
        }

        return {
          id: file.filename,
          originalName: file.originalname,
          filename: file.filename,
          size: file.size,
          mimeType: file.mimetype,
          category,
          url: `/uploads/${file.filename}`,
          uploadedAt: new Date(),
          uploadedBy: req.user._id
        };
      });

      res.json({
        status: 'success',
        data: {
          files: uploadedFiles,
          count: uploadedFiles.length
        }
      });

    } catch (error) {
      console.error('Multiple file upload error:', error);
      res.status(500).json({
        status: 'error',
        message: 'Server error during file upload'
      });
    }
  });
});

// @route   GET /api/upload/file/:filename
// @desc    Serve uploaded file
// @access  Private
router.get('/file/:filename', authMiddleware, async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, '../uploads', filename);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch (error) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found'
      });
    }

    // Serve the file
    res.sendFile(path.resolve(filePath));

  } catch (error) {
    console.error('File serve error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while serving file'
    });
  }
});

// @route   DELETE /api/upload/file/:filename
// @desc    Delete uploaded file
// @access  Private
router.delete('/file/:filename', authMiddleware, async (req, res) => {
  try {
    const filename = req.params.filename;
    const filePath = path.join(__dirname, '../uploads', filename);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch (error) {
      return res.status(404).json({
        status: 'error',
        message: 'File not found'
      });
    }

    // Delete the file
    await fs.unlink(filePath);

    res.json({
      status: 'success',
      message: 'File deleted successfully'
    });

  } catch (error) {
    console.error('File deletion error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while deleting file'
    });
  }
});

// @route   GET /api/upload/user-files
// @desc    Get user's uploaded files
// @access  Private
router.get('/user-files', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    const { category, limit = 20, page = 1 } = req.query;

    // For demo purposes, return some sample files
    // In a real app, you'd track uploads in a database
    const sampleFiles = [
      {
        id: 'sample-1',
        originalName: 'resume.pdf',
        filename: 'resume-123456.pdf',
        size: 245760,
        mimeType: 'application/pdf',
        category: 'document',
        url: '/uploads/resume-123456.pdf',
        uploadedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        uploadedBy: userId
      },
      {
        id: 'sample-2',
        originalName: 'portfolio.zip',
        filename: 'portfolio-789012.zip',
        size: 5242880,
        mimeType: 'application/zip',
        category: 'document',
        url: '/uploads/portfolio-789012.zip',
        uploadedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        uploadedBy: userId
      }
    ];

    let filteredFiles = sampleFiles;
    if (category) {
      filteredFiles = sampleFiles.filter(file => file.category === category);
    }

    // Apply pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const paginatedFiles = filteredFiles.slice(skip, skip + parseInt(limit));

    res.json({
      status: 'success',
      data: {
        files: paginatedFiles,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(filteredFiles.length / parseInt(limit)),
          totalCount: filteredFiles.length,
          hasNextPage: skip + paginatedFiles.length < filteredFiles.length,
          hasPrevPage: parseInt(page) > 1,
          limit: parseInt(limit)
        }
      }
    });

  } catch (error) {
    console.error('Get user files error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Server error while fetching user files'
    });
  }
});

module.exports = router;

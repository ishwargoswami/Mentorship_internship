const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { createServer } = require('http');
const { Server } = require('socket.io');
require('dotenv').config({ path: './config.env' });

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const mentorRoutes = require('./routes/mentors');
const sessionRoutes = require('./routes/sessions');
const messageRoutes = require('./routes/messages');
const dashboardRoutes = require('./routes/dashboard');
const mentorSpecificRoutes = require('./routes/mentor');
const goalsRoutes = require('./routes/goals');
const notificationsRoutes = require('./routes/notifications');
const quickActionsRoutes = require('./routes/quickActions');
const learningPathsRoutes = require('./routes/learningPaths');
const coursesRoutes = require('./routes/courses');
const conferenceRoutes = require('./routes/conference');
const uploadRoutes = require('./routes/upload');
const connectionRoutes = require('./routes/connections');
const roleManagementRoutes = require('./routes/role-management');

// Import middleware
const { authMiddleware } = require('./middleware/auth');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const server = createServer(app);

// Socket.io setup for real-time features
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true
}));
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files from uploads directory
app.use('/uploads', express.static('uploads'));

// Make io accessible to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Database connection
mongoose.connect(process.env.DATABASE || process.env.MONGODB_URI || 'mongodb://localhost:27017/mentorship-platform', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB');
})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error);
  process.exit(1);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/mentors', mentorRoutes);
app.use('/api/sessions', authMiddleware, sessionRoutes);
app.use('/api/ratings', require('./routes/ratings'));
app.use('/api/messages', authMiddleware, messageRoutes);
app.use('/api/dashboard', authMiddleware, dashboardRoutes);
app.use('/api/mentor', authMiddleware, mentorSpecificRoutes);
app.use('/api/goals', authMiddleware, goalsRoutes);
app.use('/api/notifications', authMiddleware, notificationsRoutes);
app.use('/api/quick-actions', authMiddleware, quickActionsRoutes);
app.use('/api/learning-paths', authMiddleware, learningPathsRoutes);
app.use('/api/courses', authMiddleware, coursesRoutes);
app.use('/api/conference', conferenceRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/connections', authMiddleware, connectionRoutes);
app.use('/api/role-management', roleManagementRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);
  
  let currentUserId = null;

  // Join user to their personal room
  socket.on('join-user-room', (userId) => {
    currentUserId = userId;
    socket.join(`user-${userId}`);
    console.log(`👤 User ${userId} joined their room (${socket.id})`);
    
    // Send confirmation back to client
    socket.emit('room-joined', { userId, room: `user-${userId}` });
  });

  // Handle real-time messaging
  socket.on('message:send', (data) => {
    console.log('💬 Sending message:', data);
    socket.to(`user-${data.receiverId}`).emit('message:receive', {
      id: data.id || `msg_${Date.now()}`,
      conversationId: data.conversationId,
      senderId: data.senderId,
      receiverId: data.receiverId,
      content: data.content,
      type: data.type,
      timestamp: new Date().toISOString(),
      fileInfo: data.fileInfo,
      voiceInfo: data.voiceInfo,
      sessionInfo: data.sessionInfo
    });
  });

  // Handle typing indicators
  socket.on('typing:start', (data) => {
    console.log('✍️ User started typing:', data);
    socket.to(`user-${data.conversationId}`).emit('typing:update', {
      conversationId: data.conversationId,
      userId: data.userId,
      isTyping: true
    });
  });

  socket.on('typing:stop', (data) => {
    console.log('✍️ User stopped typing:', data);
    socket.to(`user-${data.conversationId}`).emit('typing:update', {
      conversationId: data.conversationId,
      userId: data.userId,
      isTyping: false
    });
  });

  // Handle conversation events
  socket.on('conversation:join', (conversationId) => {
    console.log(`👥 User ${currentUserId} joined conversation: ${conversationId}`);
    socket.join(`conversation-${conversationId}`);
  });

  socket.on('conversation:leave', (conversationId) => {
    console.log(`👥 User ${currentUserId} left conversation: ${conversationId}`);
    socket.leave(`conversation-${conversationId}`);
  });

  // Handle connection request events
  socket.on('connection-request-sent', (data) => {
    console.log('📤 Connection request sent event:', data);
    // This can be used for analytics or additional processing
  });

  socket.on('connection-status-updated', (data) => {
    console.log('🔄 Connection status updated:', data);
    // Broadcast to relevant users
    if (data.mentorId && data.menteeId) {
      socket.to(`user-${data.mentorId}`).emit('connection-updated', data);
      socket.to(`user-${data.menteeId}`).emit('connection-updated', data);
    }
  });

  // Handle session notifications
  socket.on('session-update', (data) => {
    console.log('📅 Session update:', data);
    io.to(`user-${data.mentorId}`).emit('session-notification', data);
    io.to(`user-${data.menteeId}`).emit('session-notification', data);
  });

  // Handle user status updates
  socket.on('user-status', (data) => {
    if (currentUserId) {
      socket.to(`user-${currentUserId}`).emit('user-status-update', {
        userId: currentUserId,
        status: data.status,
        lastSeen: data.status === 'offline' ? new Date().toISOString() : undefined
      });
    }
  });

  // Handle heartbeat for connection monitoring
  socket.on('heartbeat', () => {
    socket.emit('heartbeat-ack', { timestamp: new Date().toISOString() });
  });

  socket.on('disconnect', (reason) => {
    console.log('🔌 User disconnected:', socket.id, 'Reason:', reason);
    
    // Update user status to offline if they were logged in
    if (currentUserId) {
      socket.to(`user-${currentUserId}`).emit('user-status-update', {
        userId: currentUserId,
        status: 'offline',
        lastSeen: new Date().toISOString()
      });
    }
  });

  // Handle connection errors
  socket.on('error', (error) => {
    console.error('🚨 Socket error:', error);
  });
});

// Error handling middleware (should be last)
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'error',
    message: 'Route not found'
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
});

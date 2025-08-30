import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Users, 
  Calendar, 
  Star, 
  TrendingUp,
  MessageSquare,
  Clock,
  Target,
  Award,
  Zap,
  Bell,
  Settings,
  Video,
  Filter,
  Download,
  Eye,
  ArrowUpRight,
  CheckCircle,
  AlertCircle,
  Activity,
  PieChart,
  Search,
  Plus,
  BarChart3,
  Edit,
  Trash2,
  Heart,
  MapPin,
  Mail,
  Phone,
  Globe,
  Briefcase,
  GraduationCap,
  ChevronRight,
  BarChart2
} from 'lucide-react';
import { EnhancedNavbar } from '../components/layout/EnhancedNavbar';
import { MentorSelection } from '../components/mentee/MentorSelection';
import { ConnectedMentors } from '../components/connections/ConnectedMentors';
import { ConnectionDashboard } from '../components/connections/ConnectionDashboard';

import { useAuth } from '../contexts/AuthContext';
import { api, DashboardStats, Goal, LearningPath, Course, MentorConnection, Notification } from '../services/api';
import { useConnectionNotifications } from '../hooks/useConnectionNotifications';

export const MenteeDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({});
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [upcomingSessions, setUpcomingSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'learning' | 'goals' | 'mentors' | 'connections'>('overview');

  // Connection notifications for real-time updates
  const { unreadConnectionCount } = useConnectionNotifications({
    onConnectionAccepted: (notification) => {
      console.log('✅ Connection accepted:', notification);
      // Refresh all data when connection is accepted
      fetchDashboardData();
    },
    onConnectionRejected: (notification) => {
      console.log('❌ Connection rejected:', notification);
      // Refresh all data when connection is rejected
      fetchDashboardData();
    }
  });
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [progressData, setProgressData] = useState<any[]>([]);
  const [timeRange, setTimeRange] = useState('month');
  const [refreshing, setRefreshing] = useState(false);
  const [learningGoals, setLearningGoals] = useState<Goal[]>([]);
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>([]);
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);
  const [myMentors, setMyMentors] = useState<MentorConnection[]>([]);
  const [showQuickActionModal, setShowQuickActionModal] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setRefreshing(true);
      
      // Fetch all data in parallel
      const [
        statsResponse, 
        activityResponse, 
        sessionsResponse, 
        progressResponse,
        goalsResponse,
        learningPathsResponse,
        recommendedCoursesResponse,
        myMentorsResponse,
        notificationsResponse
      ] = await Promise.all([
        api.getDashboardStats().catch(() => ({ status: 'error', data: null })),
        api.getRecentActivity(10).catch(() => ({ status: 'error', data: null })),
        api.getUpcomingSessions(5).catch(() => ({ status: 'error', data: null })),
        api.getProgressChart(timeRange).catch(() => ({ status: 'error', data: null })),
        api.getGoals().catch(() => ({ status: 'error', data: null })),
        api.getLearningPaths().catch(() => ({ status: 'error', data: null })),
        api.getRecommendedCourses(6).catch(() => ({ status: 'error', data: null })),
        api.getMyMentors().catch(() => ({ status: 'error', data: null })),
        api.getNotifications(20).catch(() => ({ status: 'error', data: null }))
      ]);

      // Update state with real data
      if (statsResponse.status === 'success' && statsResponse.data?.stats) {
        setStats(statsResponse.data.stats);
      } else {
        console.error('Failed to load dashboard stats:', statsResponse.message);
        setStats({});
      }

      if (activityResponse.status === 'success' && activityResponse.data?.activities) {
        setRecentActivity(activityResponse.data.activities);
      } else {
        console.error('Failed to load recent activity:', activityResponse.message);
        setRecentActivity([]);
      }

      if (sessionsResponse.status === 'success' && sessionsResponse.data?.sessions) {
        setUpcomingSessions(sessionsResponse.data.sessions);
      } else {
        console.error('Failed to load upcoming sessions:', sessionsResponse.message);
        setUpcomingSessions([]);
      }

      if (progressResponse.status === 'success' && progressResponse.data?.progressData) {
        setProgressData(progressResponse.data.progressData);
      } else {
        console.error('Failed to load progress data:', progressResponse.message);
        setProgressData([]);
      }

      if (goalsResponse.status === 'success' && goalsResponse.data?.goals) {
        setLearningGoals(goalsResponse.data.goals);
      } else {
        console.error('Failed to load goals:', goalsResponse.message);
        setLearningGoals([]);
      }

      if (learningPathsResponse.status === 'success' && learningPathsResponse.data?.learningPaths) {
        setLearningPaths(learningPathsResponse.data.learningPaths);
      } else {
        console.error('Failed to load learning paths:', learningPathsResponse.message);
        setLearningPaths([]);
      }

      if (recommendedCoursesResponse.status === 'success' && recommendedCoursesResponse.data?.courses) {
        setRecommendedCourses(recommendedCoursesResponse.data.courses);
      } else {
        console.error('Failed to load recommended courses:', recommendedCoursesResponse.message);
        setRecommendedCourses([]);
      }

      if (myMentorsResponse.status === 'success' && myMentorsResponse.data?.mentors) {
        console.log('✅ My Mentors loaded successfully:', myMentorsResponse.data.mentors);
        setMyMentors(myMentorsResponse.data.mentors);
      } else {
        console.error('Failed to load mentors:', myMentorsResponse.message);
        console.log('❌ My Mentors response:', myMentorsResponse);
        setMyMentors([]);
      }

      if (notificationsResponse.status === 'success' && notificationsResponse.data?.notifications) {
        setNotifications(notificationsResponse.data.notifications);
      } else {
        console.error('Failed to load notifications:', notificationsResponse.message);
        setNotifications([]);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Set empty states on error
      setStats({});
      setRecentActivity([]);
      setUpcomingSessions([]);
      setProgressData([]);
      setLearningGoals([]);
      setLearningPaths([]);
      setRecommendedCourses([]);
      setMyMentors([]);
      setNotifications([]);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const refreshDashboard = async () => {
    await fetchDashboardData();
  };



  // Action handlers for functional buttons
  const handleQuickScheduleSession = () => {
    if (myMentors.length > 0) {
      // Navigate to messages with the first mentor to access session booking
      const firstMentor = myMentors[0].mentor;
      window.location.href = `/messages?mentee=${firstMentor._id}`;
    } else {
      // Redirect to find mentors if no mentors connected
      alert('You need to connect with a mentor first to schedule sessions');
      window.location.href = '/mentors';
    }
  };

  const handleFindMentors = async () => {
    try {
      const userInterests = user?.menteeProfile?.interests || ['React', 'JavaScript'];
      const response = await api.quickFindMentors(userInterests);
      if (response.status === 'success') {
        // Could open a modal with recommended mentors or redirect to mentors page
        window.open('/mentors', '_blank');
      }
    } catch (error) {
      console.error('Error finding mentors:', error);
      window.open('/mentors', '_blank');
    }
  };

  const handleSetGoal = () => {
    setShowQuickActionModal('goal');
  };

  const handleViewProgress = () => {
    // Navigate to a detailed progress page or show detailed view
    setActiveTab('learning');
  };

  const handleMarkNotificationAsRead = async (notificationId: string) => {
    try {
      await api.markNotificationAsRead(notificationId);
      setNotifications(notifications.map(n => 
        n._id === notificationId ? { ...n, read: true } : n
      ));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllNotificationsAsRead = async () => {
    try {
      await api.markAllNotificationsAsRead();
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  };

  const handleClearAllNotifications = async () => {
    if (window.confirm('Are you sure you want to delete all notifications? This action cannot be undone.')) {
      try {
        // For now, we'll clear them locally. In a real app, you'd call an API endpoint
        setNotifications([]);
        setShowNotifications(false);
      } catch (error) {
        console.error('Error clearing all notifications:', error);
      }
    }
  };

  const handleGoalUpdate = async (goalId: string, progress: number) => {
    try {
      const response = await api.updateGoalProgress(goalId, progress);
      if (response.status === 'success') {
        setLearningGoals(goals => 
          goals.map(g => g._id === goalId ? { ...g, progress } : g)
        );
      }
    } catch (error) {
      console.error('Error updating goal progress:', error);
    }
  };

  const handleGoalDelete = async (goalId: string) => {
    try {
      const response = await api.deleteGoal(goalId);
      if (response.status === 'success') {
        setLearningGoals(goals => goals.filter(g => g._id !== goalId));
      }
    } catch (error) {
      console.error('Error deleting goal:', error);
    }
  };

  const handleEnrollInPath = async (pathId: string) => {
    try {
      const response = await api.enrollInLearningPath(pathId);
      if (response.status === 'success') {
        setLearningPaths(paths => 
          paths.map(p => p._id === pathId ? { ...p, enrolled: true } : p)
        );
      }
    } catch (error) {
      console.error('Error enrolling in learning path:', error);
    }
  };

  const handleConnectWithMentor = async (mentorId: string, message?: string) => {
    try {
      const response = await api.connectWithMentor(mentorId, message);
      if (response.status === 'success') {
        // Refresh mentors list
    await fetchDashboardData();
      }
    } catch (error) {
      console.error('Error connecting with mentor:', error);
    }
  };

  const handleScheduleWithMentor = async (mentorId: string) => {
    try {
      const response = await api.quickScheduleSession(mentorId);
      if (response.status === 'success') {
        window.open(response.data?.sessionUrl || '/calendar', '_blank');
      }
    } catch (error) {
      console.error('Error scheduling with mentor:', error);
      window.open('/calendar', '_blank');
    }
  };

  const handleMessageMentor = (mentorId: string) => {
    window.open(`/messages?mentor=${mentorId}`, '_blank');
  };

  const menteeStats = [
    {
      title: 'Hours Learned',
      value: stats.totalHoursLearned || 0,
      change: `+${stats.thisMonthHours || 0} this month`,
      icon: BookOpen,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/20'
    },
    {
      title: 'Active Mentors',
      value: stats.totalMentors || 0,
      change: `${stats.completedSessions || 0} sessions completed`,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/20'
    },
    {
      title: 'Learning Streak',
      value: `${stats.learningStreak || 0} days`,
      change: `${stats.completionRate || 0}% completion rate`,
      icon: Zap,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100 dark:bg-yellow-900/20'
    },
    {
      title: 'Goals Achieved',
      value: `${stats.goalsAchieved || 0}`,
      change: `${stats.unreadMessages || 0} unread messages`,
      icon: Target,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100 dark:bg-purple-900/20'
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
        <EnhancedNavbar />
        <div className="pt-16 flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'learning', label: 'Learning Path', icon: BookOpen },
    { id: 'mentors', label: 'My Mentors', icon: Users },
    { id: 'connections', label: 'Connections', icon: MessageSquare },
    { id: 'goals', label: 'Goals', icon: Target }
  ];

  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <EnhancedNavbar />
      
      <div className="pt-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Enhanced Header with Notifications and Actions */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl p-6 text-white relative overflow-hidden"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 bg-white/5 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>
            
            <div className="relative flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-4">
                  <h1 className="text-3xl font-bold">
                    Keep learning, {user?.name}! 🚀
                  </h1>
                  <div className="flex space-x-2">
                    {refreshing && (
                      <div className="animate-spin w-6 h-6 border-2 border-white/30 border-t-white rounded-full"></div>
                    )}
                  </div>
                </div>
                <p className="text-green-100 text-lg mb-4">
                  Your journey to success continues. Check your progress and upcoming sessions.
                </p>
                
                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button 
                    onClick={refreshDashboard}
                    disabled={refreshing}
                    className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
                  >
                    <Activity className={`w-4 h-4 ${refreshing ? 'animate-pulse' : ''}`} />
                    <span>Refresh</span>
                  </button>
                  
                  <button 
                    onClick={handleFindMentors}
                    className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg flex items-center space-x-2 transition-colors"
                  >
                    <Search className="w-4 h-4" />
                    <span>Find Mentors</span>
                  </button>
                  
                  <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-white border-none focus:ring-2 focus:ring-white/50"
                  >
                    <option value="week" className="text-gray-900">This Week</option>
                    <option value="month" className="text-gray-900">This Month</option>
                    <option value="quarter" className="text-gray-900">This Quarter</option>
                    <option value="year" className="text-gray-900">This Year</option>
                  </select>
                </div>
              </div>
              
              {/* Right Side Actions */}
              <div className="hidden lg:flex items-center space-x-4">
                {/* Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors relative"
                  >
                    <Bell className="w-6 h-6" />
                    {unreadNotifications > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadNotifications}
                      </span>
                    )}
                  </button>
                  
                  {/* Notifications Dropdown */}
                  <AnimatePresence>
                    {showNotifications && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-slate-700 z-50"
                      >
                        <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between">
                          <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                          <div className="flex items-center space-x-2">
                            {unreadNotifications > 0 && (
                              <button
                                onClick={handleMarkAllNotificationsAsRead}
                                className="text-sm text-blue-600 hover:text-blue-800"
                              >
                                Mark all read
                              </button>
                            )}
                            {notifications.length > 0 && (
                              <button
                                onClick={handleClearAllNotifications}
                                className="text-sm text-red-600 hover:text-red-800"
                              >
                                Clear all
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {notifications.length > 0 ? notifications.map((notification) => (
                            <div
                              key={notification._id}
                              onClick={() => !notification.read && handleMarkNotificationAsRead(notification._id)}
                              className={`p-4 border-b border-gray-100 dark:border-slate-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer ${
                                !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                              }`}
                            >
                              <div className="flex items-start space-x-3">
                                <div className={`w-2 h-2 rounded-full mt-2 ${
                                  notification.priority === 'high' ? 'bg-red-500' :
                                  notification.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                                }`}></div>
                                <div className="flex-1">
                                  <h4 className="font-medium text-gray-900 dark:text-white">
                                    {notification.title}
                                  </h4>
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {notification.message}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                                    {new Date(notification.createdAt).toLocaleString()}
                                  </p>
                                </div>
                                {!notification.read && (
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                )}
                              </div>
                            </div>
                          )) : (
                            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                              No notifications yet
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                {/* Learning Streak Display */}
                <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold">{stats.learningStreak || 0}</div>
                    <div className="text-xs">Streak</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Advanced Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-gray-200 dark:border-slate-700">
            <nav className="-mb-px flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-green-500 text-green-600 dark:text-green-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 hover:border-gray-300'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {menteeStats.map((stat, index) => (
                  <motion.div
                    key={stat.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700 hover:shadow-md transition-shadow cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                        <stat.icon className={stat.color} size={24} />
                      </div>
                      <div className="flex items-center space-x-1">
                        <TrendingUp className="text-green-500" size={16} />
                        <ArrowUpRight className="text-gray-400" size={14} />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {stat.value}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">{stat.change}</p>
                  </motion.div>
                ))}
              </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Upcoming Sessions */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Upcoming Sessions
                </h2>
                <Calendar className="text-blue-600" size={24} />
              </div>

              {upcomingSessions.length > 0 ? (
                <div className="space-y-4">
                  {upcomingSessions.map((session: any, index) => (
                    <div
                      key={session._id}
                      className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-slate-700 rounded-lg"
                    >
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                        <Calendar className="text-green-600" size={20} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {session.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          with {session.mentor?.name}
                        </p>
                        <div className="flex items-center space-x-4 mt-1">
                          <span className="text-xs text-gray-500 dark:text-gray-500 flex items-center">
                            <Clock size={12} className="mr-1" />
                            {new Date(session.scheduledAt).toLocaleDateString()} at{' '}
                            {new Date(session.scheduledAt).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </span>
                          <span className="text-xs text-blue-600 dark:text-blue-400">
                            {session.duration} min
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => window.open(`/video-call/${session._id}`, '_blank')}
                        className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700"
                      >
                        Join
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400">
                    No upcoming sessions scheduled
                  </p>
                  <button 
                    onClick={handleFindMentors}
                    className="mt-2 text-blue-600 hover:text-blue-800"
                  >
                    Find a mentor
                  </button>
                </div>
              )}
            </motion.div>
          </div>

          {/* Learning Progress */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Learning Progress
                </h2>
                <TrendingUp className="text-green-600" size={24} />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Completion Rate</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {stats.completionRate || 0}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${stats.completionRate || 0}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Learning Streak</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {stats.learningStreak || 0} days
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min((stats.learningStreak || 0) * 10, 100)}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Goals Achieved</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {stats.goalsAchieved || 0}/5
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((stats.goalsAchieved || 0) / 5) * 100}%` }}
                  ></div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700 mb-8"
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Quick Actions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <button 
              onClick={handleFindMentors}
              className="flex items-center space-x-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
            >
              <Users className="text-blue-600" size={24} />
              <div className="text-left">
                <div className="font-medium text-gray-900 dark:text-white">
                  Find Mentors
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Browse and connect with experts
                </div>
              </div>
            </button>
            
            <button 
              onClick={() => window.open('/messages', '_blank')}
              className="flex items-center space-x-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
            >
              <MessageSquare className="text-green-600" size={24} />
              <div className="text-left">
                <div className="font-medium text-gray-900 dark:text-white">
                  Check Messages
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Chat with your mentors
                </div>
              </div>
            </button>
            
            <button 
              onClick={handleSetGoal}
              className="flex items-center space-x-3 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
            >
              <Target className="text-purple-600" size={24} />
              <div className="text-left">
                <div className="font-medium text-gray-900 dark:text-white">
                  Set Goals
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Plan your learning journey
                </div>
              </div>
            </button>

            <button 
              onClick={handleQuickScheduleSession}
              className="flex items-center space-x-3 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-colors"
            >
              <Calendar className="text-orange-600" size={24} />
              <div className="text-left">
                <div className="font-medium text-gray-900 dark:text-white">
                  Schedule Session
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  Book time with a mentor
                </div>
              </div>
            </button>
          </div>
        </motion.div>
            </motion.div>
          )}

          {/* Learning Path Tab */}
          {activeTab === 'learning' && (
            <motion.div
              key="learning"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Learning Progress Overview */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <BookOpen className="text-blue-600" size={24} />
      </div>
                    <span className="text-blue-600 text-sm font-medium">Active</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {learningPaths.filter(p => p.enrolled).length}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Learning Paths</p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <CheckCircle className="text-green-600" size={24} />
                    </div>
                    <span className="text-green-600 text-sm font-medium">+8 this week</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {learningPaths.reduce((total, path) => total + path.lessons.filter(l => l.completed).length, 0)}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Lessons Completed</p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <Award className="text-purple-600" size={24} />
                    </div>
                    <span className="text-purple-600 text-sm font-medium">New!</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {learningPaths.filter(p => p.progress === 100).length}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Certificates Earned</p>
                </div>
              </div>

              {/* Current Learning Paths */}
              <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Your Learning Paths
                  </h2>
                  <button 
                    onClick={() => window.open('/learning-paths', '_blank')}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Path</span>
                  </button>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {learningPaths.length > 0 ? learningPaths.map((path, index) => {
                    const completedLessons = path.lessons.filter(l => l.completed).length;
                    const totalLessons = path.lessons.length;
                    const colorMap = {
                      'Beginner': 'green',
                      'Intermediate': 'blue', 
                      'Advanced': 'purple'
                    };
                    const color = colorMap[path.difficulty] || 'blue';
                    
                    return (
                    <motion.div
                      key={path._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gray-50 dark:bg-slate-700 rounded-lg p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{path.title}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            with {path.mentor?.name || 'Self-paced'}
                          </p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-500">
                            <span>{path.difficulty}</span>
                            <span>•</span>
                            <span>{path.estimatedHours} hours</span>
                          </div>
                        </div>
                        <div className={`w-16 h-16 rounded-full flex items-center justify-center bg-${color}-100 dark:bg-${color}-900/20`}>
                          <span className={`text-${color}-600 font-bold`}>{Math.round(path.progress)}%</span>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Progress</span>
                          <span className="text-gray-900 dark:text-white font-medium">
                            {completedLessons}/{totalLessons} lessons
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${path.progress}%` }}
                            transition={{ duration: 0.8, delay: index * 0.1 }}
                            className={`bg-${color}-600 h-2 rounded-full`}
                          ></motion.div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-4">
                        <button 
                          onClick={() => window.open(`/learning-paths/${path._id}`, '_blank')}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          Continue Learning
                        </button>
                        <ChevronRight className="text-gray-400" size={16} />
                      </div>
                    </motion.div>
                    );
                  }) : (
                    <div className="col-span-2 text-center py-12">
                      <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        No learning paths enrolled yet
                      </p>
                      <button 
                        onClick={() => window.open('/learning-paths', '_blank')}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Browse Learning Paths
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Recommended Courses */}
              <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Recommended for You
                  </h2>
                  <button 
                    onClick={() => window.open('/courses', '_blank')}
                    className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                  >
                    View All
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {recommendedCourses.length > 0 ? recommendedCourses.map((course, index) => (
                    <div key={course._id} className="border border-gray-200 dark:border-slate-600 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <img 
                        src={course.thumbnail} 
                        alt={course.title}
                        className="w-full h-32 object-cover rounded-lg mb-3"
                      />
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">{course.title}</h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        by {course.mentor?.name || 'Unknown'}
                      </p>
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500 mb-3">
                        <div className="flex items-center space-x-1">
                          <Star className="text-yellow-500" size={12} fill="currentColor" />
                          <span>{course.rating}</span>
                        </div>
                        <span>{course.studentsCount} students</span>
                        <span>{course.duration}</span>
                      </div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          ${course.price}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded ${
                          course.difficulty === 'Beginner' ? 'bg-green-100 text-green-800' :
                          course.difficulty === 'Intermediate' ? 'bg-blue-100 text-blue-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {course.difficulty}
                        </span>
                      </div>
                      <button 
                        onClick={() => window.open(`/courses/${course._id}`, '_blank')}
                        className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Enroll Now
                      </button>
                    </div>
                  )) : (
                    <div className="col-span-3 text-center py-8">
                      <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 dark:text-gray-400">
                        No recommended courses available
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* My Mentors Tab */}
          {activeTab === 'mentors' && (
            <motion.div
              key="mentors"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <ConnectedMentors 
                mentors={myMentors} 
                isLoading={isLoading || refreshing}
              />





            </motion.div>
          )}

          {/* Connections Tab */}
          {activeTab === 'connections' && (
            <motion.div
              key="connections"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="space-y-8">
                <ConnectionDashboard defaultView="sent" />
                
                <div className="border-t border-neutral-200 dark:border-neutral-700 pt-8">
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-4">
                    Find New Mentors
                  </h3>
                  <MentorSelection 
                    showHeader={false}
                    maxMentors={6}
                    filterByInterests={true}
                  />
                </div>
              </div>
            </motion.div>
          )}

          {/* Goals Tab */}
          {activeTab === 'goals' && (
            <motion.div
              key="goals"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Goals Overview */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <Target className="text-green-600" size={24} />
                    </div>
                    <span className="text-green-600 text-sm font-medium">Active</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{learningGoals.length}</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Active Goals</p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <CheckCircle className="text-blue-600" size={24} />
                    </div>
                    <span className="text-blue-600 text-sm font-medium">This month</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">2</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Goals Completed</p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <BarChart2 className="text-purple-600" size={24} />
                    </div>
                    <span className="text-purple-600 text-sm font-medium">Overall</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">68%</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Avg Progress</p>
                </div>
                
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                      <Zap className="text-yellow-600" size={24} />
                    </div>
                    <span className="text-yellow-600 text-sm font-medium">Streak</span>
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">12</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">Days Consistent</p>
                </div>
              </div>

              {/* Current Goals */}
              <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Your Learning Goals
                  </h2>
                  <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2">
                    <Plus className="w-4 h-4" />
                    <span>Add New Goal</span>
                  </button>
                </div>
                
                <div className="space-y-4">
                  {learningGoals.map((goal, index) => (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gray-50 dark:bg-slate-700 rounded-lg p-6"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="font-semibold text-gray-900 dark:text-white">{goal.title}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              goal.priority === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                              goal.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                              'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                            }`}>
                              {goal.priority} priority
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            Due: {new Date(goal.dueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                            <Edit size={16} />
                          </button>
                          <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Progress</span>
                          <span className="font-medium text-gray-900 dark:text-white">{goal.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${goal.progress}%` }}
                            transition={{ duration: 0.8, delay: index * 0.1 }}
                            className={`h-2 rounded-full ${
                              goal.progress >= 80 ? 'bg-green-600' :
                              goal.progress >= 50 ? 'bg-blue-600' :
                              goal.progress >= 25 ? 'bg-yellow-600' :
                              'bg-red-600'
                            }`}
                          ></motion.div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                          <Clock size={14} />
                          <span>{Math.ceil((new Date(goal.dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days left</span>
                        </div>
                        <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                          Update Progress
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Goal Templates */}
              <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    Goal Templates
                  </h2>
                  <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                    View All Templates
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { title: 'Learn a New Programming Language', category: 'Technical Skills', duration: '3 months', difficulty: 'Intermediate' },
                    { title: 'Build a Portfolio Project', category: 'Project-based', duration: '2 months', difficulty: 'Advanced' },
                    { title: 'Prepare for Technical Interviews', category: 'Career Development', duration: '6 weeks', difficulty: 'Intermediate' },
                    { title: 'Master System Design', category: 'Architecture', duration: '4 months', difficulty: 'Advanced' },
                    { title: 'Improve Communication Skills', category: 'Soft Skills', duration: '8 weeks', difficulty: 'Beginner' },
                    { title: 'Get Industry Certification', category: 'Certification', duration: '3 months', difficulty: 'Intermediate' }
                  ].map((template, index) => (
                    <div key={template.title} className="border border-gray-200 dark:border-slate-600 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <h3 className="font-medium text-gray-900 dark:text-white mb-2">{template.title}</h3>
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500">
                          <span>Category:</span>
                          <span className="font-medium">{template.category}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500">
                          <span>Duration:</span>
                          <span className="font-medium">{template.duration}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500">
                          <span>Difficulty:</span>
                          <span className={`font-medium ${
                            template.difficulty === 'Advanced' ? 'text-red-600' :
                            template.difficulty === 'Intermediate' ? 'text-yellow-600' :
                            'text-green-600'
                          }`}>{template.difficulty}</span>
                        </div>
                      </div>
                      <button className="w-full px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors">
                        Use Template
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};


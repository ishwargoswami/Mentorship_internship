import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  DollarSign, 
  Users, 
  Calendar, 
  Star, 
  MessageSquare,
  BarChart3,
  Bell,
  Video,
  PieChart,
  ChevronRight,
  RefreshCw,
  Clock,
  Timer,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  AlertCircle,
  Phone,
  Mail,
  Search,
  Filter,
  Download,
  Plus,
  Edit,
  Eye,
  MoreHorizontal,
  ThumbsUp,
  Activity,
  Target,
  Award
} from 'lucide-react';
import { EnhancedNavbar } from '../components/layout/EnhancedNavbar';
import { ConnectionDashboard } from '../components/connections/ConnectionDashboard';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';
import { useConnectionNotifications } from '../hooks/useConnectionNotifications';

interface MentorStats {
  totalEarnings: number;
  totalSessions: number;
  activeMentees: number;
  averageRating: number;
  monthlyEarnings: number;
  sessionsThisMonth: number;
  newMenteesThisMonth: number;
  completionRate: number;
}

interface MentorSession {
  _id: string;
  mentee: {
    _id: string;
    name: string;
    avatar: string;
    email: string;
  };
  sessionType: string;
  scheduledAt: string;
  duration: number;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'rescheduled';
  price: number;
  notes?: string;
  meetingLink?: string;
  rating?: number;
  feedback?: string;
}

interface MentorMentee {
  _id: string;
  user: {
    _id: string;
    name: string;
    avatar: string;
    email: string;
  };
  connectedAt: string;
  totalSessions: number;
  lastSession?: string;
  status: 'active' | 'inactive';
  averageRating?: number;
  totalSpent: number;
}

interface MentorNotification {
  _id: string;
  type: 'booking' | 'message' | 'review' | 'connection' | 'cancellation';
  title: string;
  message: string;
  data?: any;
  read: boolean;
  createdAt: string;
}

export const MentorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'sessions' | 'mentees' | 'connections' | 'analytics' | 'earnings'>('overview');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Connection notifications for real-time updates
  const { unreadConnectionCount } = useConnectionNotifications({
    onNewConnectionRequest: (notification) => {
      console.log('📨 New connection request received:', notification);
      // Optionally refresh connection data
      if (activeTab === 'connections') {
        // Trigger refresh of connections
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 500);
      }
    },
    onConnectionAccepted: (notification) => {
      console.log('✅ Connection accepted - refreshing mentees:', notification);
      // Refresh mentees data when connection is accepted
      loadDashboardData();
    }
  });
  
  // State for different data types
  const [stats, setStats] = useState<MentorStats>({
    totalEarnings: 0,
    totalSessions: 0,
    activeMentees: 0,
    averageRating: 0,
    monthlyEarnings: 0,
    sessionsThisMonth: 0,
    newMenteesThisMonth: 0,
    completionRate: 0
  });
  
  const [sessions, setSessions] = useState<MentorSession[]>([]);
  const [mentees, setMentees] = useState<MentorMentee[]>([]);
  const [notifications, setNotifications] = useState<MentorNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [earnings, setEarnings] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');
  const [sessionFilter, setSessionFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all');
  const [menteeFilter, setMenteeFilter] = useState<'all' | 'active' | 'inactive'>('all');

  useEffect(() => {
    loadDashboardData();
  }, [timeRange]);

  const loadDashboardData = async () => {
    try {
      setRefreshing(true);
      
      // Load data in parallel
      const [
        statsResponse,
        sessionsResponse,
        menteesResponse,
        notificationsResponse,
        earningsResponse,
        analyticsResponse
      ] = await Promise.all([
        api.getMentorDashboardStats().catch(() => ({ status: 'error', data: null })),
        api.getMentorSessions('upcoming', 1, 10).catch(() => ({ status: 'error', data: null })),
        api.getMyMentees().catch(() => ({ status: 'error', data: null })),
        api.getMentorNotifications(1, 20).catch(() => ({ status: 'error', data: null })),
        api.getMentorEarnings(timeRange).catch(() => ({ status: 'error', data: null })),
        api.getMentorAnalytics(timeRange).catch(() => ({ status: 'error', data: null }))
      ]);

      // Update state with real data
      if (statsResponse.status === 'success' && statsResponse.data?.stats) {
        setStats(statsResponse.data.stats);
      } else {
        console.error('Failed to load mentor stats:', statsResponse.message);
        setStats({});
      }

      if (sessionsResponse.status === 'success' && sessionsResponse.data?.sessions) {
        setSessions(sessionsResponse.data.sessions);
      } else {
        console.error('Failed to load mentor sessions:', sessionsResponse.message);
        setSessions([]);
      }

      if (menteesResponse.status === 'success' && menteesResponse.data?.mentees) {
        console.log('✅ My Mentees loaded successfully:', menteesResponse.data.mentees.length, 'mentees');
        console.log('📋 Mentees data structure:', menteesResponse.data.mentees[0]);
        // Transform the data to match the expected format
        const transformedMentees = menteesResponse.data.mentees.map((menteeData: any) => ({
          _id: menteeData.mentee._id || menteeData.mentee.id,
          name: menteeData.mentee.name,
          email: menteeData.mentee.email,
          avatar: menteeData.mentee.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(menteeData.mentee.name)}&background=10b981&color=fff`,
          connectedAt: menteeData.connectedAt,
          totalSessions: menteeData.mentee.stats?.totalSessions || 0,
          status: 'active', // Default status
          goals: menteeData.goals || [],
          connectionType: menteeData.connectionType,
          bio: menteeData.mentee.bio || '',
          lastActive: new Date().toISOString() // Default to now
        }));
        console.log('🔄 Setting transformed mentees:', transformedMentees.length, 'mentees');
        setMentees(transformedMentees);
      } else {
        console.error('❌ Failed to load mentees:', menteesResponse.message || 'Unknown error');
        console.log('📄 Mentees response:', menteesResponse);
        // Don't clear mentees if we already have data - only clear on first load
        if (mentees.length === 0) {
          setMentees([]);
        }
      }

      if (notificationsResponse.status === 'success' && notificationsResponse.data?.notifications) {
        setNotifications(notificationsResponse.data.notifications);
      } else {
        console.error('Failed to load notifications:', notificationsResponse.message);
        setNotifications([]);
      }

      if (earningsResponse.status === 'success' && earningsResponse.data?.earnings) {
        setEarnings(earningsResponse.data.earnings);
      } else {
        console.error('Failed to load earnings:', earningsResponse.message);
        setEarnings([]);
      }

      if (analyticsResponse.status === 'success' && analyticsResponse.data?.analytics) {
        setAnalytics(analyticsResponse.data.analytics);
      } else {
        console.error('Failed to load analytics:', analyticsResponse.message);
        setAnalytics({});
      }

    } catch (error) {
      console.error('❌ Critical error loading dashboard data:', error);
      // Only set empty states on first load - preserve existing data on refresh errors
      if (isLoading) {
        setStats({});
        setSessions([]);
        setMentees([]);
        setNotifications([]);
        setEarnings([]);
        setAnalytics({});
      } else {
        console.log('⚠️ Preserving existing data due to refresh error');
      }
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };



  // Action handlers
  const handleSessionAction = async (sessionId: string, action: 'start' | 'complete' | 'cancel') => {
    try {
      if (action === 'start') {
        // Redirect to internal video call instead of external meeting link
        window.open(`/video-call/${sessionId}`, '_blank');
      } else {
        await api.updateSessionStatus(sessionId, action === 'complete' ? 'completed' : 'cancelled');
        // Refresh sessions
        const response = await api.getMentorSessions('upcoming');
        if (response.status === 'success') {
          setSessions(response.data?.sessions || []);
        }
      }
    } catch (error) {
      console.error('Error updating session:', error);
    }
  };

  const handleMessageMentee = (menteeId: string) => {
    // Navigate to messages page with the specific mentee
    // Use the existing window to avoid duplicates
    window.location.href = `/messages?mentee=${menteeId}`;
  };

  const handleNotificationClick = async (notification: MentorNotification) => {
    if (!notification.read) {
      try {
        await api.markMentorNotificationAsRead(notification._id);
        setNotifications(prev => 
          prev.map(n => n._id === notification._id ? { ...n, read: true } : n)
        );
      } catch (error) {
        console.error('Error marking notification as read:', error);
      }
    }
    
    // Handle notification action based on type
    switch (notification.type) {
      case 'booking':
        setActiveTab('sessions');
        break;
      case 'message':
        window.open('/messages', '_blank');
        break;
      case 'connection':
        setActiveTab('mentees');
        break;
    }
    
    setShowNotifications(false);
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getFilteredSessions = () => {
    if (sessionFilter === 'all') return sessions;
    return sessions.filter(session => {
      switch (sessionFilter) {
        case 'upcoming': return ['pending', 'confirmed'].includes(session.status);
        case 'completed': return session.status === 'completed';
        case 'cancelled': return session.status === 'cancelled';
        default: return true;
      }
    });
  };

  const getFilteredMentees = () => {
    if (menteeFilter === 'all') return mentees;
    return mentees.filter(mentee => mentee.status === menteeFilter);
  };



  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'sessions', label: 'Sessions', icon: Calendar },
    { id: 'mentees', label: 'My Mentees', icon: Users },
    { id: 'connections', label: 'Connections', icon: MessageSquare },
    { id: 'analytics', label: 'Analytics', icon: PieChart },
    { id: 'earnings', label: 'Earnings', icon: DollarSign }
  ];

  const unreadNotifications = notifications.filter(n => !n.read).length;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
        <EnhancedNavbar />
        <div className="pt-16 flex items-center justify-center h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading your mentor dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <EnhancedNavbar />
      
      <div className="pt-16">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-3xl font-bold">Welcome back, {user?.name}!</h1>
                <p className="text-blue-100 mt-2">Here's your mentoring activity overview</p>
              </div>
              
              <div className="flex items-center space-x-4 mt-4 md:mt-0">
                <button
                  onClick={() => loadDashboardData()}
                  disabled={refreshing}
                  className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors flex items-center space-x-2"
                >
                  <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
                
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="p-3 bg-white/20 hover:bg-white/30 rounded-xl transition-colors relative"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadNotifications > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                        {unreadNotifications}
                      </span>
                    )}
                  </button>
                  
                  {/* Notifications Dropdown */}
                  <AnimatePresence>
                    {showNotifications && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-slate-700 z-50"
                      >
                        <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900 dark:text-white">Notifications</h3>
                            <div className="flex items-center space-x-2">
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                {unreadNotifications} unread
                              </span>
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
                        </div>
                        
                        <div className="max-h-96 overflow-y-auto">
                          {notifications.length > 0 ? (
                            notifications.slice(0, 10).map((notification) => (
                              <div
                                key={notification._id}
                                onClick={() => handleNotificationClick(notification)}
                                className={`p-4 border-b border-gray-100 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer ${
                                  !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                                }`}
                              >
                                <div className="flex items-start space-x-3">
                                  <div className={`p-2 rounded-lg ${
                                    notification.type === 'booking' ? 'bg-green-100 text-green-600 dark:bg-green-900/20' :
                                    notification.type === 'message' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/20' :
                                    'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20'
                                  }`}>
                                    {notification.type === 'booking' && <Calendar size={16} />}
                                    {notification.type === 'message' && <MessageSquare size={16} />}
                                    {notification.type === 'review' && <Star size={16} />}
                                  </div>
                                  
                                  <div className="flex-1">
                                    <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                                      {notification.title}
                                    </h4>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
                                      {notification.message}
                                    </p>
                                    <p className="text-gray-500 dark:text-gray-500 text-xs mt-2">
                                      {formatDate(notification.createdAt)}
                                    </p>
                                  </div>
                                  
                                  {!notification.read && (
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                  )}
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                              <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
                              <p>No notifications yet</p>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-slate-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex space-x-8">
              {tabs.map((tab) => {
                const IconComponent = tab.icon;
                const showBadge = tab.id === 'connections' && unreadConnectionCount > 0;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 transition-colors relative ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    <IconComponent size={18} />
                    <span>{tab.label}</span>
                    {showBadge && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {unreadConnectionCount > 9 ? '9+' : unreadConnectionCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content - Overview Only for Now */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                        <DollarSign className="text-green-600" size={24} />
                      </div>
                      <span className="text-green-600 text-sm font-medium">+12.5%</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(stats.totalEarnings)}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Total Earnings</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                        <Calendar className="text-blue-600" size={24} />
                      </div>
                      <span className="text-blue-600 text-sm font-medium">This month</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.sessionsThisMonth}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Sessions Completed</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                        <Users className="text-purple-600" size={24} />
                      </div>
                      <span className="text-purple-600 text-sm font-medium">Active</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.activeMentees}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Active Mentees</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                        <Star className="text-yellow-600" size={24} />
                      </div>
                      <span className="text-yellow-600 text-sm font-medium">Excellent</span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.averageRating}</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Average Rating</p>
                  </div>
                </div>

                {/* Upcoming Sessions */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Upcoming Sessions
                    </h2>
                    <button
                      onClick={() => setActiveTab('sessions')}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                    >
                      View All
                      <ChevronRight size={16} className="ml-1" />
                    </button>
                  </div>
                  
                  {sessions.filter(s => ['pending', 'confirmed'].includes(s.status)).length > 0 ? (
                    <div className="space-y-4">
                      {sessions.filter(s => ['pending', 'confirmed'].includes(s.status)).slice(0, 3).map((session) => (
                        <div
                          key={session._id}
                          className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700 rounded-lg"
                        >
                          <div className="flex items-center space-x-4">
                            <img
                              src={session.mentee.avatar}
                              alt={session.mentee.name}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                            <div>
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {session.sessionType}
                              </h3>
                              <p className="text-gray-600 dark:text-gray-400 text-sm">
                                with {session.mentee.name}
                              </p>
                              <p className="text-gray-500 dark:text-gray-500 text-xs">
                                {formatDate(session.scheduledAt)} • {session.duration}min
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                              {formatCurrency(session.price)}
                            </span>
                            <button
                              onClick={() => handleSessionAction(session._id, 'start')}
                              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                            >
                              <Video size={16} />
                              <span>Join</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 dark:text-gray-400">No upcoming sessions</p>
                    </div>
                  )}
                </div>

                {/* Recent Mentees */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Recent Mentees
                    </h2>
                    <button
                      onClick={() => setActiveTab('mentees')}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                    >
                      View All
                      <ChevronRight size={16} className="ml-1" />
                    </button>
                  </div>
                  
                  {mentees.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {mentees.slice(0, 6).map((mentee) => (
                        <div
                          key={mentee._id}
                          className="p-4 bg-gray-50 dark:bg-slate-700 rounded-lg hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-center space-x-3 mb-3">
                            <img
                              src={mentee.avatar}
                              alt={mentee.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                            <div>
                              <h3 className="font-medium text-gray-900 dark:text-white">
                                {mentee.name}
                              </h3>
                              <p className="text-gray-500 dark:text-gray-400 text-sm">
                                {mentee.totalSessions} sessions
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-1">
                              <Star className="text-yellow-400 fill-current" size={14} />
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {mentee.averageRating || 'N/A'}
                              </span>
                            </div>
                            
                            <button
                              onClick={() => handleMessageMentee(mentee._id)}
                              className="text-blue-600 hover:text-blue-800 text-sm"
                            >
                              <MessageSquare size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 dark:text-gray-400">No mentees yet</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Sessions Tab */}
            {activeTab === 'sessions' && (
              <motion.div
                key="sessions"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Session Management
                  </h2>
                  <div className="flex items-center space-x-4">
                    <select 
                      value={sessionFilter}
                      onChange={(e) => setSessionFilter(e.target.value as any)}
                      className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Sessions</option>
                      <option value="upcoming">Upcoming</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button 
                      onClick={() => window.open('/calendar', '_blank')}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                    >
                      <Plus size={16} />
                      <span>Block Time</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="p-6">
                    {getFilteredSessions().length > 0 ? (
                      <div className="space-y-4">
                        {getFilteredSessions().map((session) => (
                          <div
                            key={session._id}
                            className="flex items-center justify-between p-6 bg-gray-50 dark:bg-slate-700 rounded-lg hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-center space-x-4">
                              <img
                                src={session.mentee.avatar}
                                alt={session.mentee.name}
                                className="w-16 h-16 rounded-full object-cover"
                              />
                              
                              <div>
                                <div className="flex items-center space-x-3 mb-2">
                                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {session.sessionType}
                                  </h3>
                                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                                    {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                                  </span>
                                </div>
                                
                                <p className="text-gray-600 dark:text-gray-400 mb-1">
                                  with {session.mentee.name}
                                </p>
                                
                                <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                                  <div className="flex items-center space-x-1">
                                    <Clock size={14} />
                                    <span>{formatDate(session.scheduledAt)}</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <Timer size={14} />
                                    <span>{session.duration}min</span>
                                  </div>
                                  <div className="flex items-center space-x-1">
                                    <DollarSign size={14} />
                                    <span>{formatCurrency(session.price)}</span>
                                  </div>
                                </div>
                                
                                {session.notes && (
                                  <p className="text-gray-600 dark:text-gray-400 text-sm mt-2 italic">
                                    "{session.notes}"
                                  </p>
                                )}
                                
                                {session.rating && (
                                  <div className="flex items-center space-x-2 mt-2">
                                    <div className="flex items-center space-x-1">
                                      {[...Array(5)].map((_, i) => (
                                        <Star
                                          key={i}
                                          size={14}
                                          className={i < session.rating! ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                                        />
                                      ))}
                                    </div>
                                    <span className="text-sm text-gray-600 dark:text-gray-400">
                                      "{session.feedback}"
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-2">
                              {['pending', 'confirmed'].includes(session.status) && (
                                <>
                                  <button
                                    onClick={() => handleSessionAction(session._id, 'start')}
                                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                                  >
                                    <Video size={16} />
                                    <span>Start</span>
                                  </button>
                                  <button
                                    onClick={() => handleSessionAction(session._id, 'cancel')}
                                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                                  >
                                    Cancel
                                  </button>
                                </>
                              )}
                              
                              <button
                                onClick={() => handleMessageMentee(session.mentee._id)}
                                className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                              >
                                <MessageSquare size={20} />
                              </button>
                              
                              <div className="relative">
                                <button className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors">
                                  <MoreHorizontal size={20} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          No sessions found
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {sessionFilter === 'all' 
                            ? 'Sessions will appear here once mentees book time with you'
                            : `No ${sessionFilter} sessions found`
                          }
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Mentees Tab */}
            {activeTab === 'mentees' && (
              <motion.div
                key="mentees"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    My Mentees
                  </h2>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                      <input
                        type="text"
                        placeholder="Search mentees..."
                        className="pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <select 
                      value={menteeFilter}
                      onChange={(e) => setMenteeFilter(e.target.value as any)}
                      className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="p-6">
                    {getFilteredMentees().length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {getFilteredMentees().map((mentee) => (
                          <div
                            key={mentee._id}
                            className="p-6 bg-gray-50 dark:bg-slate-700 rounded-lg hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-center space-x-4 mb-4">
                              <img
                                src={mentee.avatar}
                                alt={mentee.name}
                                className="w-16 h-16 rounded-full object-cover"
                              />
                              <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                  {mentee.name}
                                </h3>
                                <p className="text-gray-600 dark:text-gray-400 text-sm">
                                  {mentee.email}
                                </p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    mentee.status === 'active' 
                                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                                      : 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                                  }`}>
                                    {mentee.status}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Total Sessions:</span>
                                <span className="font-medium text-gray-900 dark:text-white">
                                  {mentee.totalSessions}
                                </span>
                              </div>
                              
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Total Spent:</span>
                                <span className="font-medium text-gray-900 dark:text-white">
                                  {formatCurrency(mentee.totalSpent)}
                                </span>
                              </div>
                              
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Avg Rating:</span>
                                <div className="flex items-center space-x-1">
                                  <Star className="text-yellow-400 fill-current" size={14} />
                                  <span className="font-medium text-gray-900 dark:text-white">
                                    {mentee.averageRating || 'N/A'}
                                  </span>
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-600 dark:text-gray-400">Connected:</span>
                                <span className="text-gray-500 dark:text-gray-400">
                                  {formatDate(mentee.connectedAt)}
                                </span>
                              </div>
                              
                              {mentee.lastSession && (
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-600 dark:text-gray-400">Last Session:</span>
                                  <span className="text-gray-500 dark:text-gray-400">
                                    {formatDate(mentee.lastSession)}
                                  </span>
                                </div>
                              )}
                            </div>
                            
                            <div className="flex items-center space-x-2 mt-6">
                              <button
                                onClick={() => handleMessageMentee(mentee._id)}
                                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                              >
                                <MessageSquare size={16} />
                                <span>Message</span>
                              </button>
                              <button 
                                onClick={() => window.open(`tel:${mentee.email}`, '_blank')}
                                className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                              >
                                <Phone size={16} />
                              </button>
                              <button 
                                onClick={() => window.open(`mailto:${mentee.email}`, '_blank')}
                                className="p-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-600 transition-colors"
                              >
                                <Mail size={16} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                          No mentees found
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          {menteeFilter === 'all' 
                            ? 'Mentees will appear here once they connect with you'
                            : `No ${menteeFilter} mentees found`
                          }
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Connections Tab */}
            {activeTab === 'connections' && (
              <motion.div
                key="connections"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <ConnectionDashboard defaultView="received" />
              </motion.div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <motion.div
                key="analytics"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Analytics & Performance
                  </h2>
                  <div className="flex items-center space-x-4">
                    <select
                      value={timeRange}
                      onChange={(e) => setTimeRange(e.target.value as any)}
                      className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="week">Last Week</option>
                      <option value="month">Last Month</option>
                      <option value="year">Last Year</option>
                    </select>
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
                      <Download size={16} />
                      <span>Export</span>
                    </button>
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                        <CheckCircle className="text-green-600" size={24} />
                      </div>
                      <TrendingUp className="text-green-500" size={20} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {analytics?.completionRate || 94}%
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Session Completion Rate</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                        <Clock className="text-blue-600" size={24} />
                      </div>
                      <TrendingUp className="text-blue-500" size={20} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {analytics?.averageSessionDuration || 72}min
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Avg Session Duration</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                        <ThumbsUp className="text-purple-600" size={24} />
                      </div>
                      <TrendingUp className="text-purple-500" size={20} />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {analytics?.repeatClientRate || 68}%
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Repeat Client Rate</p>
                  </div>
                </div>

                {/* Session Type Breakdown */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Session Type Breakdown
                  </h3>
                  
                  {analytics?.sessionTypeBreakdown && (
                    <div className="space-y-4">
                      {analytics.sessionTypeBreakdown.map((type: any, index: number) => (
                        <div key={index} className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className={`w-4 h-4 rounded-full ${
                              index === 0 ? 'bg-blue-500' :
                              index === 1 ? 'bg-green-500' :
                              index === 2 ? 'bg-yellow-500' : 'bg-purple-500'
                            }`}></div>
                            <span className="text-gray-900 dark:text-white font-medium">
                              {type.type}
                            </span>
                          </div>
                          
                          <div className="flex items-center space-x-4">
                            <span className="text-gray-600 dark:text-gray-400">
                              {type.count} sessions
                            </span>
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {type.percentage}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Rating Overview */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Rating Overview
                  </h3>
                  
                  <div className="flex items-center space-x-8">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                        {stats.averageRating}
                      </div>
                      <div className="flex items-center justify-center space-x-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={20}
                            className={i < Math.floor(stats.averageRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Based on {stats.totalSessions} sessions
                      </p>
                    </div>
                    
                    <div className="flex-1">
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <div key={rating} className="flex items-center space-x-3 mb-2">
                          <span className="text-sm text-gray-600 dark:text-gray-400 w-8">
                            {rating}★
                          </span>
                          <div className="flex-1 bg-gray-200 dark:bg-slate-600 rounded-full h-2">
                            <div 
                              className="bg-yellow-400 h-2 rounded-full"
                              style={{ width: `${rating === 5 ? 70 : rating === 4 ? 20 : rating === 3 ? 8 : rating === 2 ? 2 : 0}%` }}
                            ></div>
                          </div>
                          <span className="text-sm text-gray-600 dark:text-gray-400 w-8">
                            {rating === 5 ? 70 : rating === 4 ? 20 : rating === 3 ? 8 : rating === 2 ? 2 : 0}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Earnings Tab */}
            {activeTab === 'earnings' && (
              <motion.div
                key="earnings"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Earnings & Payouts
                  </h2>
                  <div className="flex items-center space-x-4">
                    <select
                      value={timeRange}
                      onChange={(e) => setTimeRange(e.target.value as any)}
                      className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="week">This Week</option>
                      <option value="month">This Month</option>
                      <option value="year">This Year</option>
                    </select>
                    <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2">
                      <Download size={16} />
                      <span>Request Payout</span>
                    </button>
                  </div>
                </div>

                {/* Earnings Overview */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                        <DollarSign className="text-green-600" size={24} />
                      </div>
                      <div className="flex items-center space-x-1 text-green-600">
                        <TrendingUp size={16} />
                        <span className="text-sm font-medium">
                          +{earnings?.growth || 12.1}%
                        </span>
                      </div>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(earnings?.thisMonth || stats.monthlyEarnings)}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">This Month</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                        <TrendingUp className="text-blue-600" size={24} />
                      </div>
                      <span className="text-blue-600 text-sm font-medium">Total</span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(earnings?.total || stats.totalEarnings)}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">All Time Earnings</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                        <Clock className="text-yellow-600" size={24} />
                      </div>
                      <span className="text-yellow-600 text-sm font-medium">Pending</span>
                    </div>
                    <h3 className="text-3xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency((earnings?.thisMonth || stats.monthlyEarnings) * 0.15)}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Available for Payout</p>
                  </div>
                </div>

                {/* Earnings by Session Type */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Earnings by Session Type
                  </h3>
                  
                  {earnings?.bySessionType && (
                    <div className="space-y-4">
                      {earnings.bySessionType.map((type: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700 rounded-lg">
                          <div className="flex items-center space-x-4">
                            <div className={`w-3 h-3 rounded-full ${
                              index === 0 ? 'bg-blue-500' :
                              index === 1 ? 'bg-green-500' :
                              index === 2 ? 'bg-yellow-500' : 'bg-purple-500'
                            }`}></div>
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">
                                {type.type}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {type.count} sessions completed
                              </p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className="text-lg font-bold text-gray-900 dark:text-white">
                              {formatCurrency(type.amount)}
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {formatCurrency(type.amount / type.count)}/session
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Payout History */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">
                    Recent Payouts
                  </h3>
                  
                  <div className="space-y-4">
                    {[
                      { date: '2024-01-15', amount: 2890, status: 'completed', method: 'Bank Transfer' },
                      { date: '2023-12-15', amount: 3240, status: 'completed', method: 'PayPal' },
                      { date: '2023-11-15', amount: 2650, status: 'completed', method: 'Bank Transfer' }
                    ].map((payout, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                            <CheckCircle className="text-green-600" size={20} />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {payout.method}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {formatDate(payout.date)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className="text-lg font-bold text-gray-900 dark:text-white">
                            {formatCurrency(payout.amount)}
                          </p>
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
                            {payout.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

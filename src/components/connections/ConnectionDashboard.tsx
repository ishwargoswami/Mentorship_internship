import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Send, 
  Bell,
  TrendingUp,
  MessageSquare,
  Calendar,
  Star,
  Filter,
  Search,
  MoreHorizontal
} from 'lucide-react';
import { useConnections } from '../../hooks/useConnections';
import { useAuth } from '../../contexts/AuthContext';
import { RealTimeConnectionRequests } from './RealTimeConnectionRequests';

interface ConnectionDashboardProps {
  defaultView?: 'overview' | 'received' | 'sent';
}

export const ConnectionDashboard: React.FC<ConnectionDashboardProps> = ({ 
  defaultView = 'overview' 
}) => {
  const { user } = useAuth();
  const { 
    connections, 
    loading, 
    getConnectionStats,
    notifications,
    clearNotifications 
  } = useConnections();
  
  const [activeView, setActiveView] = useState(defaultView);
  const [searchTerm, setSearchTerm] = useState('');

  const stats = getConnectionStats();

  // Calculate additional metrics
  const recentConnections = connections
    .filter(conn => {
      const daysSince = Math.floor(
        (new Date().getTime() - new Date(conn.createdAt).getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysSince <= 7;
    })
    .length;

  const responseRate = stats.received > 0 
    ? Math.round(((stats.received - stats.pendingReceived) / stats.received) * 100)
    : 0;

  const statCards = [
    {
      title: 'Total Connections',
      value: stats.total,
      icon: Users,
      color: 'bg-blue-500',
      change: `+${recentConnections} this week`,
      changeType: 'positive' as const
    },
    {
      title: 'Pending Requests',
      value: stats.pending,
      icon: Clock,
      color: 'bg-yellow-500',
      change: `${stats.pendingReceived} received`,
      changeType: 'neutral' as const
    },
    {
      title: 'Accepted',
      value: stats.accepted,
      icon: CheckCircle,
      color: 'bg-green-500',
      change: `${responseRate}% response rate`,
      changeType: 'positive' as const
    },
    {
      title: 'Sent Requests',
      value: stats.sent,
      icon: Send,
      color: 'bg-purple-500',
      change: `${stats.pendingSent} pending`,
      changeType: 'neutral' as const
    }
  ];

  const recentActivity = connections
    .slice(0, 5)
    .map(connection => {
      const otherUser = connection.mentor._id === user?.id ? connection.mentee : connection.mentor;
      const isReceived = connection.mentor._id === user?.id;
      
      return {
        id: connection.id,
        type: isReceived ? 'received' : 'sent',
        user: otherUser,
        status: connection.status,
        timestamp: connection.createdAt,
        message: connection.requestMessage
      };
    });

  if (loading && connections.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600 dark:text-gray-400">Loading connections...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Connection Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your mentorship connections and requests
          </p>
        </div>
        
        {/* Real-time indicator */}
        <div className="flex items-center space-x-4">
          {notifications.length > 0 && (
            <button
              onClick={clearNotifications}
              className="flex items-center space-x-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
            >
              <Bell className="w-4 h-4" />
              <span className="text-sm">{notifications.length} new</span>
            </button>
          )}
          <div className="flex items-center space-x-2 text-sm text-green-600 dark:text-green-400">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Real-time</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-gray-200 dark:border-slate-700">
        <nav className="flex space-x-8">
          {[
            { id: 'overview', label: 'Overview', icon: TrendingUp },
            { id: 'received', label: 'Received', icon: Users, badge: stats.pendingReceived },
            { id: 'sent', label: 'Sent', icon: Send, badge: stats.pendingSent }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeView === tab.id
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge && tab.badge > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[1.25rem] h-5 flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeView === 'overview' && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white mt-1">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <stat.icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="mt-4">
                  <span className={`text-sm ${
                    stat.changeType === 'positive' 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-gray-600 dark:text-gray-400'
                  }`}>
                    {stat.change}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Recent Activity */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
            <div className="p-6 border-b border-gray-200 dark:border-slate-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Activity
              </h3>
            </div>
            <div className="p-6">
              {recentActivity.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400">No recent activity</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-center space-x-4 p-4 rounded-lg border border-gray-100 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors"
                    >
                      <img
                        src={activity.user.avatar}
                        alt={activity.user.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {activity.user.name}
                          </p>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            activity.status === 'pending' 
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                              : activity.status === 'accepted'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300'
                          }`}>
                            {activity.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                          {activity.type === 'received' ? 'Sent you a request' : 'You sent a request'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">Message Mentors</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Chat with connected mentors</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <Calendar className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">Schedule Sessions</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Book mentorship sessions</p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                  <Star className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">Find Mentors</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Discover new mentors</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Received Requests Tab */}
      {activeView === 'received' && (
        <RealTimeConnectionRequests type="received" />
      )}

      {/* Sent Requests Tab */}
      {activeView === 'sent' && (
        <RealTimeConnectionRequests type="sent" />
      )}
    </div>
  );
};

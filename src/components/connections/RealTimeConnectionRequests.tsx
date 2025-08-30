import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, 
  X, 
  Clock, 
  User, 
  MessageSquare, 
  Calendar, 
  Target,
  Bell,
  RefreshCw,
  Filter,
  Star,
  ArrowRight
} from 'lucide-react';
import { useConnections } from '../../hooks/useConnections';
import { useAuth } from '../../contexts/AuthContext';
import { Connection } from '../../services/connectionService';

interface RealTimeConnectionRequestsProps {
  type: 'received' | 'sent';
}

export const RealTimeConnectionRequests: React.FC<RealTimeConnectionRequestsProps> = ({ type }) => {
  const { user } = useAuth();
  const {
    receivedRequests,
    sentRequests,
    acceptConnection,
    rejectConnection,
    cancelConnection,
    refreshConnections,
    loading,
    error,
    notifications,
    clearNotifications
  } = useConnections();

  const [selectedStatus, setSelectedStatus] = useState('pending');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [responseMessage, setResponseMessage] = useState('');
  const [showResponseModal, setShowResponseModal] = useState<{ connectionId: string; action: 'accept' | 'reject' } | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);

  // Get connections based on type
  const connections = type === 'received' ? receivedRequests : sentRequests;
  
  // Filter by status
  const filteredConnections = connections.filter(connection => 
    selectedStatus === 'all' || connection.status === selectedStatus
  );

  const handleAccept = async (connectionId: string, message: string = '') => {
    setProcessingId(connectionId);
    try {
      await acceptConnection(connectionId, message);
      setShowResponseModal(null);
      setResponseMessage('');
    } catch (err: any) {
      console.error('Failed to accept connection:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (connectionId: string, message: string = '') => {
    setProcessingId(connectionId);
    try {
      await rejectConnection(connectionId, message);
      setShowResponseModal(null);
      setResponseMessage('');
    } catch (err: any) {
      console.error('Failed to reject connection:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleCancel = async (connectionId: string) => {
    setProcessingId(connectionId);
    try {
      await cancelConnection(connectionId);
    } catch (err: any) {
      console.error('Failed to cancel connection:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'accepted': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      case 'cancelled': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  const getConnectionTypeIcon = (connectionType: string) => {
    switch (connectionType) {
      case 'mentorship': return <User className="w-4 h-4" />;
      case 'consultation': return <MessageSquare className="w-4 h-4" />;
      case 'collaboration': return <Target className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (connection: Connection) => {
    // Determine priority based on connection age and type
    const daysSinceRequest = Math.floor(
      (new Date().getTime() - new Date(connection.requestedAt).getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysSinceRequest > 7) return 'border-red-300 dark:border-red-700';
    if (daysSinceRequest > 3) return 'border-yellow-300 dark:border-yellow-700';
    return 'border-gray-200 dark:border-slate-700';
  };

  const pendingConnectionsCount = filteredConnections.filter(c => c.status === 'pending').length;
  const unreadNotifications = notifications.filter(n => n.type === 'new_connection_request').length;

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
      {/* Header with notifications */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center space-x-2">
            <span>{type === 'received' ? 'Received Requests' : 'Sent Requests'}</span>
            {pendingConnectionsCount > 0 && (
              <span className="bg-blue-600 text-white text-sm px-2 py-1 rounded-full">
                {pendingConnectionsCount}
              </span>
            )}
          </h2>
          
          {/* Real-time indicator */}
          <div className="flex items-center space-x-2 text-sm text-green-600 dark:text-green-400">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live</span>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Notifications Bell */}
          {notifications.length > 0 && (
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {unreadNotifications}
                </span>
              )}
            </button>
          )}
          
          {/* Refresh Button */}
          <button
            onClick={refreshConnections}
            disabled={loading}
            className="flex items-center space-x-2 px-3 py-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          
          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Real-time Notifications Panel */}
      <AnimatePresence>
        {showNotifications && notifications.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-blue-900 dark:text-blue-100">Real-time Updates</h3>
              <button
                onClick={clearNotifications}
                className="text-blue-600 dark:text-blue-400 text-sm hover:underline"
              >
                Clear all
              </button>
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {notifications.slice(0, 5).map((notification, index) => (
                <div key={index} className="text-sm text-blue-800 dark:text-blue-200 flex items-center space-x-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  <span>{notification.message}</span>
                  <span className="text-xs text-blue-600 dark:text-blue-400">
                    {formatDate(notification.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4"
        >
          <p className="text-red-600 dark:text-red-400">{error}</p>
        </motion.div>
      )}

      {/* Connection List */}
      {filteredConnections.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No {selectedStatus === 'all' ? '' : selectedStatus} {type} requests
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            {type === 'received' 
              ? "When mentees send you connection requests, they'll appear here."
              : "Connection requests you send to mentors will appear here."
            }
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          <AnimatePresence>
            {filteredConnections.map((connection) => {
              const otherUser = type === 'received' ? connection.mentee : connection.mentor;
              const isNew = notifications.some(n => n.connection?.id === connection.id);

              return (
                <motion.div
                  key={connection.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border-2 ${getPriorityColor(connection)} ${
                    isNew ? 'ring-2 ring-blue-500 ring-opacity-50' : ''
                  } transition-all duration-200 hover:shadow-md`}
                >
                  <div className="flex items-start space-x-4">
                    {/* Avatar */}
                    <div className="relative">
                      <img
                        src={otherUser.avatar}
                        alt={otherUser.name}
                        className="w-16 h-16 rounded-full object-cover"
                      />
                      {isNew && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      )}
                    </div>
                    
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                            <span>{otherUser.name}</span>
                            {connection.status === 'accepted' && (
                              <Star className="w-4 h-4 text-yellow-500" />
                            )}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">
                            {otherUser.bio || 'No bio available'}
                          </p>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(connection.status)}`}>
                            {connection.status.charAt(0).toUpperCase() + connection.status.slice(1)}
                          </span>
                          <div className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
                            {getConnectionTypeIcon(connection.connectionType)}
                            <span className="text-xs capitalize">{connection.connectionType}</span>
                          </div>
                        </div>
                      </div>

                      {/* Request Message */}
                      {connection.requestMessage && (
                        <div className="mb-4 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            <MessageSquare className="w-4 h-4 inline mr-2" />
                            "{connection.requestMessage}"
                          </p>
                        </div>
                      )}

                      {/* Goals */}
                      {connection.goals.length > 0 && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2 flex items-center">
                            <Target className="w-4 h-4 mr-1" />
                            Goals:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {connection.goals.map((goal, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs rounded-full"
                              >
                                {goal}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Meta Info */}
                      <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>Requested: {formatDate(connection.requestedAt)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="w-4 h-4" />
                          <span>{connection.duration}</span>
                        </div>
                        {connection.preferredSchedule && (
                          <div className="text-xs">
                            {connection.preferredSchedule.frequency} sessions ({connection.preferredSchedule.duration}min)
                          </div>
                        )}
                      </div>

                      {/* Response Message */}
                      {connection.responseMessage && (
                        <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                          <p className="text-sm text-green-800 dark:text-green-200">
                            <strong>Response:</strong> {connection.responseMessage}
                          </p>
                        </div>
                      )}

                      {/* Actions */}
                      {connection.status === 'pending' && (
                        <div className="flex items-center space-x-3">
                          {type === 'received' ? (
                            <>
                              <button
                                onClick={() => setShowResponseModal({ connectionId: connection.id, action: 'accept' })}
                                disabled={processingId === connection.id}
                                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                              >
                                <Check className="w-4 h-4" />
                                <span>Accept</span>
                                {processingId === connection.id && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>}
                              </button>
                              <button
                                onClick={() => setShowResponseModal({ connectionId: connection.id, action: 'reject' })}
                                disabled={processingId === connection.id}
                                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                              >
                                <X className="w-4 h-4" />
                                <span>Reject</span>
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => handleCancel(connection.id)}
                              disabled={processingId === connection.id}
                              className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
                            >
                              <X className="w-4 h-4" />
                              <span>Cancel</span>
                              {processingId === connection.id && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Connection Success Actions */}
                      {connection.status === 'accepted' && (
                        <div className="flex items-center space-x-3">
                          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                            <MessageSquare className="w-4 h-4" />
                            <span>Message</span>
                          </button>
                          <button 
                            onClick={() => window.location.href = `/messages?mentee=${connection.mentee._id}`}
                            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                          >
                            <Calendar className="w-4 h-4" />
                            <span>Schedule Session</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Response Modal */}
      <AnimatePresence>
        {showResponseModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-lg p-6 w-full max-w-md mx-4"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {showResponseModal.action === 'accept' ? 'Accept' : 'Reject'} Connection Request
              </h3>
              
              <textarea
                value={responseMessage}
                onChange={(e) => setResponseMessage(e.target.value)}
                placeholder={`Add a ${showResponseModal.action === 'accept' ? 'welcome' : 'rejection'} message (optional)`}
                className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
              
              <div className="flex items-center space-x-3 mt-4">
                <button
                  onClick={() => {
                    if (showResponseModal.action === 'accept') {
                      handleAccept(showResponseModal.connectionId, responseMessage);
                    } else {
                      handleReject(showResponseModal.connectionId, responseMessage);
                    }
                  }}
                  disabled={processingId === showResponseModal.connectionId}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors disabled:opacity-50 ${
                    showResponseModal.action === 'accept'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white'
                  }`}
                >
                  {processingId === showResponseModal.connectionId ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    showResponseModal.action === 'accept' ? 'Accept' : 'Reject'
                  )}
                </button>
                <button
                  onClick={() => {
                    setShowResponseModal(null);
                    setResponseMessage('');
                  }}
                  className="flex-1 py-2 px-4 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

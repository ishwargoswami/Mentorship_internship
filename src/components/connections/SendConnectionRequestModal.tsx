import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Send, 
  User, 
  MessageSquare, 
  Target, 
  Clock, 
  Calendar,
  Star,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useConnections } from '../../hooks/useConnections';
import { ConnectionRequest } from '../../services/connectionService';
import { testBackendConnection, testAuthConnection } from '../../utils/testConnection';
import { testConnectionRequest, testMentorExists, testUserRole, testAndSwitchRole } from '../../utils/testConnectionRequest';
import { useAuth } from '../../contexts/AuthContext';

interface SendConnectionRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  mentor: {
    _id: string;
    name: string;
    avatar: string;
    bio?: string;
    mentorProfile?: {
      title?: string;
      company?: string;
      expertise: string[];
      hourlyRate?: number;
      responseTime?: string;
    };
  };
}

export const SendConnectionRequestModal: React.FC<SendConnectionRequestModalProps> = ({
  isOpen,
  onClose,
  mentor
}) => {
  const { user } = useAuth();
  const { sendConnectionRequest, hasConnectionWith } = useConnections();
  
  // Form state
  const [formData, setFormData] = useState<ConnectionRequest>({
    mentorId: mentor._id,
    requestMessage: '',
    connectionType: 'mentorship',
    duration: 'ongoing',
    goals: [],
    preferredSchedule: {
      frequency: 'weekly',
      duration: 60,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  });
  
  const [currentGoal, setCurrentGoal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState<{
    backendStatus: string;
    authStatus: string;
    showDebug: boolean;
  }>({
    backendStatus: 'Checking...',
    authStatus: 'Checking...',
    showDebug: false
  });

  // Check if connection already exists
  const existingConnection = hasConnectionWith(mentor._id);

  // Debug connection status
  useEffect(() => {
    const checkConnections = async () => {
      const backendTest = await testBackendConnection();
      const authTest = await testAuthConnection();
      
      // Additional debug info
      const token = localStorage.getItem('auth_token');
      const hasToken = !!token;
      const tokenLength = token?.length || 0;
      
      console.log('🔍 Debug Info:', {
        hasToken,
        tokenLength,
        backendTest,
        authTest,
        mentorId: mentor._id,
        currentUser: user
      });
      
      setDebugInfo(prev => ({
        ...prev,
        backendStatus: backendTest.success ? `✅ ${backendTest.message}` : `❌ ${backendTest.message}`,
        authStatus: authTest.success ? `✅ ${authTest.message} (Token: ${hasToken ? 'Present' : 'Missing'})` : `❌ ${authTest.message}`
      }));
    };

    if (isOpen) {
      checkConnections();
    }
  }, [isOpen, mentor._id, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.requestMessage.trim()) {
      setError('Please add a message explaining why you want to connect');
      return;
    }

    if (formData.goals.length === 0) {
      setError('Please add at least one goal for this mentorship');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      console.log('📤 Sending connection request with data:', formData);
      console.log('🔑 Auth token present:', !!localStorage.getItem('auth_token'));
      console.log('👤 Current user:', user);
      
      await sendConnectionRequest(formData);
      setIsSuccess(true);
      
      console.log('✅ Connection request sent successfully');
      
      // Auto close after 2 seconds
      setTimeout(() => {
        onClose();
        resetForm();
      }, 2000);
    } catch (err: any) {
      console.error('❌ Connection request failed:', err);
      console.error('❌ Error details:', {
        message: err.message,
        stack: err.stack,
        response: err.response,
        status: err.status
      });
      
      setError(err.message || 'Failed to send connection request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      mentorId: mentor._id,
      requestMessage: '',
      connectionType: 'mentorship',
      duration: 'ongoing',
      goals: [],
      preferredSchedule: {
        frequency: 'weekly',
        duration: 60,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      }
    });
    setCurrentGoal('');
    setIsSubmitting(false);
    setIsSuccess(false);
    setError('');
  };

  const addGoal = () => {
    if (currentGoal.trim() && !formData.goals.includes(currentGoal.trim())) {
      setFormData(prev => ({
        ...prev,
        goals: [...prev.goals, currentGoal.trim()]
      }));
      setCurrentGoal('');
    }
  };

  const removeGoal = (goalToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.filter(goal => goal !== goalToRemove)
    }));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      addGoal();
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
      resetForm();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={handleClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-200 dark:border-slate-700">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Send Connection Request
              </h2>
              <button
                onClick={handleClose}
                disabled={isSubmitting}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Success State */}
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 text-center"
            >
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Request Sent Successfully!
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Your connection request has been sent to {mentor.name}. You'll be notified when they respond.
              </p>
            </motion.div>
          )}

          {/* Existing Connection Notice */}
          {existingConnection && !isSuccess && (
            <div className="p-6 bg-yellow-50 dark:bg-yellow-900/20 border-b border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center space-x-3">
                <Star className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                <div>
                  <p className="text-yellow-800 dark:text-yellow-200 font-medium">
                    Existing Connection
                  </p>
                  <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                    You already have a {existingConnection.status} connection with {mentor.name}.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Form Content */}
          {!isSuccess && !existingConnection && (
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Mentor Info */}
              <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-slate-700 rounded-lg">
                <img
                  src={mentor.avatar}
                  alt={mentor.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {mentor.name}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {mentor.mentorProfile?.title} {mentor.mentorProfile?.company && `at ${mentor.mentorProfile.company}`}
                  </p>
                  <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                    {mentor.bio}
                  </p>
                </div>
              </div>

              {/* Connection Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <User className="w-4 h-4 inline mr-1" />
                  Connection Type
                </label>
                <select
                  value={formData.connectionType}
                  onChange={(e) => setFormData(prev => ({ ...prev, connectionType: e.target.value as any }))}
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="mentorship">Long-term Mentorship</option>
                  <option value="consultation">One-time Consultation</option>
                  <option value="collaboration">Project Collaboration</option>
                </select>
              </div>

              {/* Duration */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  Duration
                </label>
                <select
                  value={formData.duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value as any }))}
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="1-month">1 Month</option>
                  <option value="3-months">3 Months</option>
                  <option value="6-months">6 Months</option>
                  <option value="ongoing">Ongoing</option>
                </select>
              </div>

              {/* Request Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <MessageSquare className="w-4 h-4 inline mr-1" />
                  Why do you want to connect? *
                </label>
                <textarea
                  value={formData.requestMessage}
                  onChange={(e) => setFormData(prev => ({ ...prev, requestMessage: e.target.value }))}
                  placeholder="Tell the mentor about yourself, your background, and why you'd like their guidance..."
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={4}
                  maxLength={500}
                  required
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {formData.requestMessage.length}/500 characters
                </p>
              </div>

              {/* Goals */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Target className="w-4 h-4 inline mr-1" />
                  What are your goals? *
                </label>
                <div className="space-y-3">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={currentGoal}
                      onChange={(e) => setCurrentGoal(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="e.g., Learn React development, Improve system design skills"
                      className="flex-1 p-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      maxLength={200}
                    />
                    <button
                      type="button"
                      onClick={addGoal}
                      disabled={!currentGoal.trim()}
                      className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Add
                    </button>
                  </div>
                  
                  {formData.goals.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {formData.goals.map((goal, index) => (
                        <span
                          key={index}
                          className="flex items-center space-x-1 px-3 py-1 bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-sm rounded-full"
                        >
                          <span>{goal}</span>
                          <button
                            type="button"
                            onClick={() => removeGoal(goal)}
                            className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-200"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Preferred Schedule */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Preferred Schedule
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Frequency</label>
                    <select
                      value={formData.preferredSchedule?.frequency}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        preferredSchedule: { ...prev.preferredSchedule!, frequency: e.target.value as any }
                      }))}
                      className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                    >
                      <option value="weekly">Weekly</option>
                      <option value="bi-weekly">Bi-weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="as-needed">As needed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Session Duration</label>
                    <select
                      value={formData.preferredSchedule?.duration}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        preferredSchedule: { ...prev.preferredSchedule!, duration: parseInt(e.target.value) }
                      }))}
                      className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white text-sm"
                    >
                      <option value={30}>30 minutes</option>
                      <option value={60}>1 hour</option>
                      <option value={90}>1.5 hours</option>
                      <option value={120}>2 hours</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Debug Panel */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <span className="text-blue-800 dark:text-blue-200 font-medium text-sm">
                      Connection Diagnostics
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={async () => {
                        console.log('🧪 Running connection tests...');
                        const userTest = await testUserRole();
                        const mentorTest = await testMentorExists(mentor._id);
                        const requestTest = await testConnectionRequest(mentor._id);
                        
                        console.log('User Test:', userTest);
                        console.log('Mentor Test:', mentorTest);
                        console.log('Request Test:', requestTest);
                        
                        alert(`Tests completed. Check console for details.\n\nUser: ${userTest.message}\nMentor: ${mentorTest.message}\nRequest: ${requestTest.message}`);
                      }}
                      className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                    >
                      Test API
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (confirm('This will switch your role to mentee. Continue?')) {
                          console.log('🔄 Switching to mentee role...');
                          const result = await testAndSwitchRole('mentee');
                          alert(result.message);
                          if (result.success) {
                            window.location.reload(); // Reload to update user context
                          }
                        }
                      }}
                      className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                    >
                      Switch to Mentee
                    </button>
                    <button
                      type="button"
                      onClick={() => setDebugInfo(prev => ({ ...prev, showDebug: !prev.showDebug }))}
                      className="text-blue-600 dark:text-blue-400 text-xs underline"
                    >
                      {debugInfo.showDebug ? 'Hide Details' : 'Show Details'}
                    </button>
                  </div>
                </div>
                
                {debugInfo.showDebug && (
                  <div className="space-y-1 text-xs">
                    <div className="text-blue-700 dark:text-blue-300">
                      Backend: {debugInfo.backendStatus}
                    </div>
                    <div className="text-blue-700 dark:text-blue-300">
                      Auth: {debugInfo.authStatus}
                    </div>
                    <div className="text-blue-700 dark:text-blue-300">
                      Mentor ID: {mentor._id}
                    </div>
                    <div className="text-blue-700 dark:text-blue-300">
                      User Role: {user?.role || 'Unknown'}
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Error Display */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg"
                >
                  <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
                </motion.div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center space-x-3 pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting || !formData.requestMessage.trim() || formData.goals.length === 0}
                  className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Request</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  className="px-6 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Existing Connection Actions */}
          {existingConnection && !isSuccess && (
            <div className="p-6 space-y-4">
              <div className="text-center">
                <p className="text-gray-600 dark:text-gray-400">
                  You can view your existing connection or send a message.
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={handleClose}
                  className="flex-1 py-3 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View Connection
                </button>
                <button
                  onClick={handleClose}
                  className="px-6 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  MessageSquare, 
  Calendar, 
  Video, 
  Star, 
  MapPin, 
  Clock, 
  Target,
  Briefcase,
  Award,
  Phone,
  Mail,
  Globe,
  MoreVertical,
  UserMinus
} from 'lucide-react';
import { useLocalData } from '../../contexts/LocalDataContext';

interface ConnectedMentor {
  connection: {
    _id: string;
    connectionType: string;
    duration: string;
    goals: string[];
    connectedAt: string;
  };
  mentor: {
    _id: string;
    name: string;
    avatar: string;
    bio?: string;
    mentorProfile?: {
      title?: string;
      company?: string;
      expertise?: string[];
      hourlyRate?: number;
      responseTime?: string;
    };
    stats?: {
      rating?: {
        average: number;
        count: number;
      };
      totalSessions?: number;
    };
    location?: string;
  };
  connectedAt: string;
  connectionType: string;
  goals: string[];
}

interface ConnectedMentorsProps {
  mentors?: any[];
  isLoading?: boolean;
}

export const ConnectedMentors: React.FC<ConnectedMentorsProps> = ({ 
  mentors: propMentors = [], 
  isLoading: propIsLoading = false 
}) => {
  const { cancelConnection } = useLocalData();
  const [error, setError] = useState('');
  const [selectedMentor, setSelectedMentor] = useState<ConnectedMentor | null>(null);
  const [showDisconnectModal, setShowDisconnectModal] = useState(false);

  // Use props mentors if provided, otherwise fall back to empty array
  console.log('🔍 ConnectedMentors received data:', propMentors);
  
  const mentors = propMentors.map(mentorData => {
    // The API returns: { connection: {...}, mentor: {...}, connectedAt: ... }
    const mentor = mentorData.mentor || mentorData;
    const connection = mentorData.connection || {};
    
    return {
      _id: mentor._id || mentor.id,
      name: mentor.name || 'Unknown Mentor',
      avatar: mentor.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(mentor.name || 'Mentor')}&background=3b82f6&color=fff`,
      title: mentor.mentorProfile?.title || 'Mentor',
      company: mentor.mentorProfile?.company || 'Company',
      rating: mentor.stats?.rating?.average || 4.8,
      totalSessions: mentor.stats?.totalSessions || 0,
      nextSessionAt: null,
      responseTime: mentor.mentorProfile?.responseTime || '< 2 hours',
      expertise: mentor.mentorProfile?.expertise || ['Mentorship'],
      bio: mentor.bio || 'Experienced mentor',
      isOnline: true,
      connectionId: connection.id || mentorData.id,
      connectedAt: mentorData.connectedAt || connection.respondedAt,
      connectionType: mentorData.connectionType || connection.connectionType || 'mentorship',
      goals: mentorData.goals || connection.goals || []
    } as ConnectedMentor;
  });

  console.log('📋 ConnectedMentors mapped mentors:', mentors);
  
  const isLoading = propIsLoading;



  const handleDisconnect = async (connectionId: string) => {
    try {
      await cancelConnection(connectionId);
      setShowDisconnectModal(false);
      setSelectedMentor(null);
    } catch (err: any) {
      setError(err.message || 'Failed to disconnect');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getConnectionTypeColor = (type: string) => {
    switch (type) {
      case 'mentorship':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
      case 'consultation':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'collaboration':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
        <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
            My Mentors
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">
            {mentors.length} connected mentor{mentors.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {mentors.length === 0 ? (
        <div className="text-center py-12">
          <User className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 dark:text-white mb-2">
            No Connected Mentors
          </h3>
          <p className="text-neutral-600 dark:text-neutral-400 mb-6">
            Start connecting with mentors to accelerate your growth
          </p>
          <button
            onClick={() => window.location.href = '/mentors'}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Find Mentors
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {mentors.map((mentor, index) => {
            return (
              <motion.div
                key={mentor._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white dark:bg-neutral-800 rounded-lg border border-neutral-200 dark:border-neutral-700 p-6 hover:shadow-lg transition-shadow"
              >
                {/* Mentor Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src={mentor.avatar}
                      alt={mentor.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <h3 className="font-semibold text-neutral-900 dark:text-white">
                        {mentor.name}
                      </h3>
                      <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        {mentor.title}
                      </p>
                      {mentor.company && (
                        <p className="text-xs text-neutral-500">
                          {mentor.company}
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="relative">
                    <button
                      onClick={() => {
                        setSelectedMentor(mentor);
                        setShowDisconnectModal(true);
                      }}
                      className="p-1 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Connection Details */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConnectionTypeColor(mentor.connectionType)}`}>
                      {mentor.connectionType}
                    </span>
                    <span className="text-xs text-neutral-500">
                      Connected {formatDate(mentor.connectedAt)}
                    </span>
                  </div>

                  {mentor.stats?.rating && (
                    <div className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium text-neutral-900 dark:text-white">
                        {mentor.stats.rating.average.toFixed(1)}
                      </span>
                      <span className="text-xs text-neutral-500">
                        ({mentor.stats.rating.count} reviews)
                      </span>
                    </div>
                  )}

                  {mentor.location && (
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4 text-neutral-400" />
                      <span className="text-sm text-neutral-600 dark:text-neutral-400">
                        {mentor.location}
                      </span>
                    </div>
                  )}

                  {mentor.mentorProfile?.responseTime && (
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-neutral-400" />
                      <span className="text-sm text-neutral-600 dark:text-neutral-400">
                        {mentor.mentorProfile.responseTime} response time
                      </span>
                    </div>
                  )}
                </div>

                {/* Goals */}
                {mentor.goals && mentor.goals.length > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                      <Target className="w-4 h-4 mr-2" />
                      Goals
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {mentor.goals.slice(0, 2).map((goal, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs rounded"
                        >
                          {goal}
                        </span>
                      ))}
                      {mentor.goals.length > 2 && (
                        <span className="px-2 py-1 bg-neutral-100 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs rounded">
                          +{mentor.goals.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Expertise */}
                {mentor.mentorProfile?.expertise && mentor.mentorProfile.expertise.length > 0 && (
                  <div className="mb-4">
                    <div className="text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                      Expertise
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {mentor.mentorProfile.expertise.slice(0, 3).map((skill, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs rounded"
                        >
                          {skill}
                        </span>
                      ))}
                      {mentor.mentorProfile.expertise.length > 3 && (
                        <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-xs rounded">
                          +{mentor.mentorProfile.expertise.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                    <Video className="w-4 h-4 mr-2" />
                    Book Session
                  </button>
                  <button className="flex items-center justify-center px-3 py-2 bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors">
                    <MessageSquare className="w-4 h-4" />
                  </button>
                  <button className="flex items-center justify-center px-3 py-2 bg-neutral-100 dark:bg-neutral-700 text-neutral-600 dark:text-neutral-400 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-600 transition-colors">
                    <Calendar className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Disconnect Modal */}
      {showDisconnectModal && selectedMentor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-neutral-800 rounded-lg max-w-md w-full p-6"
          >
            <div className="flex items-center space-x-3 mb-4">
              <UserMinus className="w-6 h-6 text-red-600" />
              <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
                Disconnect from {selectedMentor.mentor.name}?
              </h3>
            </div>
            
            <p className="text-neutral-600 dark:text-neutral-400 mb-6">
              This will end your mentorship connection. You can always reconnect later if needed.
            </p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowDisconnectModal(false);
                  setSelectedMentor(null);
                }}
                className="px-4 py-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDisconnect(selectedMentor.connectionId)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Disconnect
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

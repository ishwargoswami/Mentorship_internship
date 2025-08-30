import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  User,
  Video,
  Phone,
  Plus,
  Filter,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  Users,
  Star,
  MessageSquare
} from 'lucide-react';

interface Session {
  id: string;
  title: string;
  type: 'video' | 'phone' | 'in-person';
  startTime: Date;
  endTime: Date;
  mentor?: {
    name: string;
    avatar: string;
  };
  mentee?: {
    name: string;
    avatar: string;
  };
  status: 'scheduled' | 'completed' | 'cancelled' | 'confirmed';
  location?: string;
  description?: string;
  price?: number;
  rating?: number;
}

interface CalendarProps {
  userRole: 'mentor' | 'mentee';
  sessions?: Session[];
  onScheduleSession?: () => void;
  onEditSession?: (session: Session) => void;
  onCancelSession?: (sessionId: string) => void;
}

export const SessionCalendar: React.FC<CalendarProps> = ({
  userRole,
  sessions = [],
  onScheduleSession,
  onEditSession,
  onCancelSession
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Mock sessions data
  const mockSessions: Session[] = [
    {
      id: '1',
      title: 'React Performance Optimization',
      type: 'video',
      startTime: new Date(2024, 0, 15, 14, 0),
      endTime: new Date(2024, 0, 15, 15, 0),
      mentor: {
        name: 'Dr. Michael Torres',
        avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150'
      },
      mentee: {
        name: 'Sarah Wilson',
        avatar: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150'
      },
      status: 'confirmed',
      description: 'Deep dive into React performance optimization techniques',
      price: 75,
      rating: 5
    },
    {
      id: '2',
      title: 'System Design Interview Prep',
      type: 'video',
      startTime: new Date(2024, 0, 18, 10, 0),
      endTime: new Date(2024, 0, 18, 11, 30),
      mentor: {
        name: 'Alex Rivera',
        avatar: 'https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=150'
      },
      mentee: {
        name: 'John Smith',
        avatar: 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150'
      },
      status: 'scheduled',
      description: 'Practice system design concepts and problem-solving',
      price: 100
    },
    {
      id: '3',
      title: 'Career Guidance Session',
      type: 'phone',
      startTime: new Date(2024, 0, 20, 16, 0),
      endTime: new Date(2024, 0, 20, 16, 45),
      mentor: {
        name: 'Sarah Kim',
        avatar: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150'
      },
      mentee: {
        name: 'Emily Davis',
        avatar: 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150'
      },
      status: 'completed',
      description: 'Discuss career progression and growth opportunities',
      price: 60,
      rating: 4
    }
  ];

  const allSessions = [...sessions, ...mockSessions];

  // Calendar helper functions
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getSessionsForDate = (date: Date) => {
    return allSessions.filter(session => {
      const sessionDate = new Date(session.startTime);
      return sessionDate.toDateString() === date.toDateString() &&
        (filterStatus === 'all' || session.status === filterStatus);
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'scheduled':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'completed':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const renderCalendarGrid = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Day headers
    dayNames.forEach((day) => {
      days.push(
        <div key={day} className="p-2 text-center text-sm font-medium text-gray-600 dark:text-gray-400">
          {day}
        </div>
      );
    });

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2"></div>);
    }

    // Calendar days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const sessionsForDay = getSessionsForDate(date);
      const isToday = date.toDateString() === new Date().toDateString();
      const isSelected = selectedDate?.toDateString() === date.toDateString();

      days.push(
        <motion.div
          key={day}
          whileHover={{ scale: 1.02 }}
          onClick={() => setSelectedDate(date)}
          className={`p-2 min-h-[80px] border border-gray-200 dark:border-slate-700 cursor-pointer transition-colors ${
            isSelected ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-300' :
            isToday ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-300' :
            'hover:bg-gray-50 dark:hover:bg-slate-700'
          }`}
        >
          <div className={`text-sm font-medium ${
            isToday ? 'text-yellow-600 dark:text-yellow-400' :
            isSelected ? 'text-blue-600 dark:text-blue-400' :
            'text-gray-900 dark:text-white'
          }`}>
            {day}
          </div>
          <div className="mt-1 space-y-1">
            {sessionsForDay.slice(0, 2).map((session) => (
              <div
                key={session.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedSession(session);
                  setShowSessionModal(true);
                }}
                className={`text-xs p-1 rounded truncate cursor-pointer ${getStatusColor(session.status)}`}
              >
                {session.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} {session.title}
              </div>
            ))}
            {sessionsForDay.length > 2 && (
              <div className="text-xs text-gray-500 dark:text-gray-400">
                +{sessionsForDay.length - 2} more
              </div>
            )}
          </div>
        </motion.div>
      );
    }

    return days;
  };

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Session Calendar
            </h2>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === 'month' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                Month
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === 'week' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                Week
              </button>
              <button
                onClick={() => setViewMode('day')}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  viewMode === 'day' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                Day
              </button>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Sessions</option>
              <option value="scheduled">Scheduled</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            
            <button
              onClick={onScheduleSession}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule Session</span>
            </button>
          </div>
        </div>

        {/* Month Navigation */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigateMonth('prev')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h3>
          
          <button
            onClick={() => navigateMonth('next')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {renderCalendarGrid()}
        </div>
      </div>

      {/* Upcoming Sessions */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
            Upcoming Sessions
          </h3>
          <div className="flex items-center space-x-2">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search sessions..."
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>
        
        <div className="space-y-4">
          {allSessions
            .filter(session => session.startTime > new Date() && (filterStatus === 'all' || session.status === filterStatus))
            .sort((a, b) => a.startTime.getTime() - b.startTime.getTime())
            .slice(0, 5)
            .map((session) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-slate-700 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors"
              >
                <div className="flex-shrink-0">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    session.type === 'video' ? 'bg-blue-100 dark:bg-blue-900/20' :
                    session.type === 'phone' ? 'bg-green-100 dark:bg-green-900/20' :
                    'bg-purple-100 dark:bg-purple-900/20'
                  }`}>
                    {session.type === 'video' ? (
                      <Video className={`w-6 h-6 ${
                        session.type === 'video' ? 'text-blue-600' :
                        session.type === 'phone' ? 'text-green-600' :
                        'text-purple-600'
                      }`} />
                    ) : session.type === 'phone' ? (
                      <Phone className="w-6 h-6 text-green-600" />
                    ) : (
                      <MapPin className="w-6 h-6 text-purple-600" />
                    )}
                  </div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-1">
                    <h4 className="font-medium text-gray-900 dark:text-white truncate">
                      {session.title}
                    </h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                      {session.status}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>
                        {session.startTime.toLocaleDateString()} at{' '}
                        {session.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    
                    {userRole === 'mentor' && session.mentee && (
                      <div className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>with {session.mentee.name}</span>
                      </div>
                    )}
                    
                    {userRole === 'mentee' && session.mentor && (
                      <div className="flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>with {session.mentor.name}</span>
                      </div>
                    )}
                    
                    {session.price && (
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        ${session.price}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      setSelectedSession(session);
                      setShowSessionModal(true);
                    }}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  
                  {onEditSession && (
                    <button
                      onClick={() => onEditSession(session)}
                      className="p-2 text-gray-400 hover:text-yellow-600 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  )}
                  
                  {onCancelSession && session.status !== 'completed' && (
                    <button
                      onClick={() => onCancelSession(session.id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  
                  <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
        </div>
      </div>

      {/* Session Detail Modal */}
      <AnimatePresence>
        {showSessionModal && selectedSession && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowSessionModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Session Details
                </h3>
                <button
                  onClick={() => setShowSessionModal(false)}
                  className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white mb-1">
                    {selectedSession.title}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {selectedSession.description}
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Date & Time</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {selectedSession.startTime.toLocaleDateString()}
                      <br />
                      {selectedSession.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                      {selectedSession.endTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Type</p>
                    <div className="flex items-center space-x-1 mt-1">
                      {selectedSession.type === 'video' ? (
                        <Video className="w-4 h-4 text-blue-600" />
                      ) : selectedSession.type === 'phone' ? (
                        <Phone className="w-4 h-4 text-green-600" />
                      ) : (
                        <MapPin className="w-4 h-4 text-purple-600" />
                      )}
                      <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">
                        {selectedSession.type}
                      </span>
                    </div>
                  </div>
                </div>
                
                {(selectedSession.mentor || selectedSession.mentee) && (
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                      {userRole === 'mentor' ? 'Mentee' : 'Mentor'}
                    </p>
                    <div className="flex items-center space-x-3">
                      <img
                        src={userRole === 'mentor' ? selectedSession.mentee?.avatar : selectedSession.mentor?.avatar}
                        alt="Profile"
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {userRole === 'mentor' ? selectedSession.mentee?.name : selectedSession.mentor?.name}
                        </p>
                        {selectedSession.rating && selectedSession.status === 'completed' && (
                          <div className="flex items-center space-x-1">
                            <Star className="w-3 h-3 text-yellow-500" fill="currentColor" />
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              Rated {selectedSession.rating}/5
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
                
                <div className="flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedSession.status)}`}>
                    {selectedSession.status}
                  </span>
                  
                  {selectedSession.price && (
                    <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                      ${selectedSession.price}
                    </span>
                  )}
                </div>
                
                <div className="flex space-x-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                  {selectedSession.status === 'confirmed' && (
                    <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2">
                      <Video className="w-4 h-4" />
                      <span>Join Session</span>
                    </button>
                  )}
                  
                  <button className="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center space-x-2">
                    <MessageSquare className="w-4 h-4" />
                    <span>Message</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

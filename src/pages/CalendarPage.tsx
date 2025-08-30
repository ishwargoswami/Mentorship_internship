import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Plus, 
  ChevronLeft, 
  ChevronRight,
  Video,
  Users,
  Filter,
  Search
} from 'lucide-react';
import { EnhancedNavbar } from '../components/layout/EnhancedNavbar';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: Date;
  end: Date;
  type: 'session' | 'availability' | 'blocked';
  status: 'confirmed' | 'pending' | 'cancelled';
  participants?: Array<{
    id: string;
    name: string;
    avatar: string;
    role: 'mentor' | 'mentee';
  }>;
  meetingLink?: string;
}

export const CalendarPage: React.FC = () => {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<'month' | 'week' | 'day'>('month');
  const [filter, setFilter] = useState<'all' | 'sessions' | 'availability'>('all');

  useEffect(() => {
    loadCalendarData();
  }, [currentDate, view]);

  const loadCalendarData = async () => {
    try {
      setIsLoading(true);
      
      // Load sessions for the current month
      const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const sessionsResponse = user?.role === 'mentor' 
        ? await api.getMentorSessions('all', 1, 100)
        : await api.getUpcomingSessions(100);

      if (sessionsResponse.status === 'success') {
        const sessionEvents: CalendarEvent[] = (sessionsResponse.data?.sessions || []).map((session: any) => ({
          id: session._id,
          title: session.title || `Session with ${user?.role === 'mentor' ? session.mentee?.name : session.mentor?.name}`,
          description: session.description,
          start: new Date(session.scheduledAt),
          end: new Date(new Date(session.scheduledAt).getTime() + session.duration * 60000),
          type: 'session' as const,
          status: session.status,
          participants: [
            ...(session.mentor ? [{
              id: session.mentor._id || session.mentor,
              name: session.mentor.name || 'Mentor',
              avatar: session.mentor.avatar || '',
              role: 'mentor' as const
            }] : []),
            ...(session.mentee ? [{
              id: session.mentee._id || session.mentee,
              name: session.mentee.name || 'Mentee',
              avatar: session.mentee.avatar || '',
              role: 'mentee' as const
            }] : [])
          ],
          meetingLink: session.meetingLink
        }));

        setEvents(sessionEvents);
      } else {
        setEvents([]);
      }
    } catch (error) {
      console.error('Error loading calendar data:', error);
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Calendar helper functions
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + (direction === 'next' ? 1 : -1));
      return newDate;
    });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const getEventsForDate = (date: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.start);
      return eventDate.toDateString() === date.toDateString();
    });
  };

  const filteredEvents = events.filter(event => {
    if (filter === 'all') return true;
    if (filter === 'sessions') return event.type === 'session';
    if (filter === 'availability') return event.type === 'availability';
    return true;
  });

  const renderCalendarGrid = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-24 bg-gray-50 dark:bg-slate-800"></div>
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dayEvents = getEventsForDate(date);
      const isSelected = selectedDate?.toDateString() === date.toDateString();

      days.push(
        <motion.div
          key={day}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: day * 0.01 }}
          onClick={() => setSelectedDate(date)}
          className={`h-24 border border-gray-200 dark:border-slate-700 cursor-pointer hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors ${
            isToday(date) ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-white dark:bg-slate-800'
          } ${isSelected ? 'ring-2 ring-blue-500' : ''}`}
        >
          <div className="p-2 h-full">
            <div className={`text-sm font-medium ${
              isToday(date) ? 'text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'
            }`}>
              {day}
            </div>
            <div className="mt-1 space-y-1">
              {dayEvents.slice(0, 2).map((event, index) => (
                <div
                  key={event.id}
                  className={`text-xs px-1 py-0.5 rounded truncate ${
                    event.type === 'session' && event.status === 'confirmed' 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                      : event.type === 'session' && event.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                      : 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
                  }`}
                >
                  {event.title}
                </div>
              ))}
              {dayEvents.length > 2 && (
                <div className="text-xs text-gray-600 dark:text-gray-400">
                  +{dayEvents.length - 2} more
                </div>
              )}
            </div>
          </div>
        </motion.div>
      );
    }

    return days;
  };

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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <EnhancedNavbar />
      
      <div className="pt-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                  <CalendarIcon className="text-blue-600" size={24} />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Calendar
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400">
                    Manage your sessions and availability
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center bg-gray-100 dark:bg-slate-700 rounded-lg">
                  {(['month', 'week', 'day'] as const).map((viewType) => (
                    <button
                      key={viewType}
                      onClick={() => setView(viewType)}
                      className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
                        view === viewType
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                      }`}
                    >
                      {viewType}
                    </button>
                  ))}
                </div>
                
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2">
                  <Plus size={16} />
                  <span>Add Event</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Calendar Grid */}
          <div className="lg:col-span-3">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700"
            >
              {/* Calendar Header */}
              <div className="p-6 border-b border-gray-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </h2>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => navigateMonth('prev')}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      onClick={() => setCurrentDate(new Date())}
                      className="px-3 py-1 text-sm bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400 rounded hover:bg-blue-200 dark:hover:bg-blue-900/30 transition-colors"
                    >
                      Today
                    </button>
                    <button
                      onClick={() => navigateMonth('next')}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>

                {/* Days of week */}
                <div className="grid grid-cols-7 mt-4">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="py-2 text-center text-sm font-medium text-gray-600 dark:text-gray-400">
                      {day}
                    </div>
                  ))}
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="p-6">
                <div className="grid grid-cols-7 gap-0 border border-gray-200 dark:border-slate-700 rounded-lg overflow-hidden">
                  {renderCalendarGrid()}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Filters */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Filter Events
              </h3>
              
              <div className="space-y-3">
                {(['all', 'sessions', 'availability'] as const).map((filterType) => (
                  <label key={filterType} className="flex items-center">
                    <input
                      type="radio"
                      name="filter"
                      value={filterType}
                      checked={filter === filterType}
                      onChange={(e) => setFilter(e.target.value as any)}
                      className="text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-900 dark:text-white capitalize">
                      {filterType === 'all' ? 'All Events' : filterType}
                    </span>
                  </label>
                ))}
              </div>
            </motion.div>

            {/* Selected Date Events */}
            {selectedDate && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  {formatDate(selectedDate)}
                </h3>
                
                <div className="space-y-3">
                  {getEventsForDate(selectedDate).length > 0 ? (
                    getEventsForDate(selectedDate).map((event) => (
                      <div
                        key={event.id}
                        className="p-3 bg-gray-50 dark:bg-slate-700 rounded-lg"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900 dark:text-white">
                            {event.title}
                          </h4>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            event.status === 'confirmed' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                          }`}>
                            {event.status}
                          </span>
                        </div>
                        
                        <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center space-x-1">
                            <Clock size={14} />
                            <span>{formatTime(event.start)} - {formatTime(event.end)}</span>
                          </div>
                          
                          {event.participants && event.participants.length > 0 && (
                            <div className="flex items-center space-x-1">
                              <Users size={14} />
                              <span>{event.participants.length}</span>
                            </div>
                          )}
                        </div>

                        {event.meetingLink && (
                          <div className="mt-2">
                            <button
                              onClick={() => window.open(event.meetingLink, '_blank')}
                              className="text-blue-600 hover:text-blue-800 text-sm flex items-center space-x-1"
                            >
                              <Video size={14} />
                              <span>Join Meeting</span>
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      No events scheduled for this date.
                    </p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Upcoming Events */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700"
            >
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Upcoming Sessions
              </h3>
              
              <div className="space-y-3">
                {filteredEvents
                  .filter(event => event.start > new Date())
                  .slice(0, 3)
                  .map((event) => (
                    <div
                      key={event.id}
                      className="p-3 bg-gray-50 dark:bg-slate-700 rounded-lg"
                    >
                      <h4 className="font-medium text-gray-900 dark:text-white text-sm mb-1">
                        {event.title}
                      </h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {event.start.toLocaleDateString()} at {formatTime(event.start)}
                      </p>
                    </div>
                  ))}
                
                {filteredEvents.filter(event => event.start > new Date()).length === 0 && (
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    No upcoming sessions.
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

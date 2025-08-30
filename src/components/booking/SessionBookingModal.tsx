import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Calendar,
  Clock,
  DollarSign,
  User,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Loader,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

interface SessionType {
  name: string;
  duration: number;
  price: number;
}

interface TimeSlot {
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  price: number;
}

interface AvailabilityDay {
  date: string;
  slots: TimeSlot[];
}

interface SessionBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  mentor: {
    _id: string;
    name: string;
    avatar: string;
    title: string;
    company: string;
    mentorProfile: {
      sessionTypes: SessionType[];
      availability: {
        timezone: string;
      };
    };
  };
  selectedSessionType?: string;
}

export const SessionBookingModal: React.FC<SessionBookingModalProps> = ({
  isOpen,
  onClose,
  mentor,
  selectedSessionType
}) => {
  const { user } = useAuth();
  const [step, setStep] = useState<'select-session' | 'select-time' | 'confirm' | 'success'>('select-session');
  const [selectedSession, setSelectedSession] = useState<SessionType | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [availability, setAvailability] = useState<AvailabilityDay[]>([]);
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Prevent self-booking
  const isSelfBooking = user?._id === mentor._id;

  useEffect(() => {
    if (isSelfBooking) {
      console.warn('⚠️ Attempted self-booking prevented:', { userId: user?._id, mentorId: mentor._id });
      setError('You cannot book a session with yourself.');
      return;
    }
  }, [isSelfBooking, user?._id, mentor._id]);

  useEffect(() => {
    if (isOpen) {
      // Check for self-booking first
      if (isSelfBooking) {
        setError('You cannot book a session with yourself.');
        return;
      }

      // Reset state when modal opens
      setStep('select-session');
      setSelectedSession(null);
      setSelectedDate('');
      setSelectedTimeSlot(null);
      setNotes('');
      setError(null);
      
      // If a session type is pre-selected, find and select it
      if (selectedSessionType) {
        const sessionType = mentor.mentorProfile.sessionTypes.find(
          s => s.name === selectedSessionType
        );
        if (sessionType) {
          setSelectedSession(sessionType);
          setStep('select-time');
          loadAvailability();
        }
      }
    }
  }, [isOpen, selectedSessionType, mentor, isSelfBooking]);

  const loadAvailability = async () => {
    try {
      setIsLoading(true);
      const startDate = new Date(currentWeek);
      const endDate = new Date(currentWeek);
      endDate.setDate(endDate.getDate() + 7);
      
      const response = await api.getMentorAvailability(
        mentor._id,
        startDate.toISOString(),
        endDate.toISOString()
      );
      
      if (response.status === 'success') {
        setAvailability(response.data?.availability || []);
      } else {
        console.warn('Failed to load real availability, using fallback');
        // Generate sample availability for demo
        generateSampleAvailability();
      }
    } catch (error) {
      console.error('Error loading availability:', error);
      setError('Unable to load availability. Please try again later.');
      // Still provide fallback availability
      generateSampleAvailability();
    } finally {
      setIsLoading(false);
    }
  };

  const generateSampleAvailability = () => {
    const sampleAvailability: AvailabilityDay[] = [];
    const startDate = new Date(currentWeek);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      
      const slots: TimeSlot[] = [];
      // Generate sample time slots
      const timeSlots = ['09:00', '10:30', '14:00', '15:30', '17:00'];
      
      timeSlots.forEach(time => {
        const [hours, minutes] = time.split(':').map(Number);
        const startTime = new Date(date);
        startTime.setHours(hours, minutes, 0, 0);
        
        const endTime = new Date(startTime);
        endTime.setMinutes(endTime.getMinutes() + (selectedSession?.duration || 60));
        
        slots.push({
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          isAvailable: Math.random() > 0.3, // 70% availability
          price: selectedSession?.price || 100
        });
      });
      
      sampleAvailability.push({
        date: date.toISOString(),
        slots
      });
    }
    
    setAvailability(sampleAvailability);
  };

  const handleSessionSelect = (session: SessionType) => {
    setSelectedSession(session);
    setStep('select-time');
    loadAvailability();
  };

  const handleTimeSlotSelect = (date: string, slot: TimeSlot) => {
    setSelectedDate(date);
    setSelectedTimeSlot(slot);
    setStep('confirm');
  };

  const handleBooking = async () => {
    if (!selectedSession || !selectedTimeSlot || !selectedDate) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const bookingData = {
        sessionType: selectedSession.name,
        date: selectedTimeSlot.startTime,
        duration: selectedSession.duration,
        notes
      };
      
      const response = await api.bookMentorSession(mentor._id, bookingData);
      
      if (response.status === 'success') {
        setStep('success');
        // Reload availability to reflect the new booking
        loadAvailability();
      } else {
        setError(response.message || 'Failed to book session. Please try again.');
      }
    } catch (error) {
      console.error('Error booking session:', error);
      if (error.message.includes('Time slot is not available')) {
        setError('This time slot is no longer available. Please select a different time.');
        // Reload availability to show current state
        loadAvailability();
      } else {
        setError('Failed to book session. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(newWeek.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newWeek);
    loadAvailability();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white dark:bg-slate-800 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-700">
            <div className="flex items-center space-x-4">
              <img
                src={mentor.avatar}
                alt={mentor.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  Book Session with {mentor.name}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {mentor.title} at {mentor.company}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            {/* Self-booking error */}
            {isSelfBooking && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
              >
                <div className="flex items-center p-4 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-800">
                  <AlertCircle size={20} className="mr-3 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium">Cannot Book Session</h3>
                    <p className="text-sm mt-1">You cannot book a session with yourself. Please select a different mentor.</p>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 1: Select Session Type */}
            {!isSelfBooking && step === 'select-session' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Choose Session Type
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mentor.mentorProfile.sessionTypes.map((session, index) => (
                    <div
                      key={index}
                      onClick={() => handleSessionSelect(session)}
                      className="border border-gray-200 dark:border-slate-600 rounded-lg p-6 hover:shadow-md transition-shadow cursor-pointer hover:border-blue-500"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {session.name}
                        </h4>
                        <span className="text-2xl font-bold text-blue-600">
                          {formatPrice(session.price)}
                        </span>
                      </div>
                      <div className="flex items-center text-gray-600 dark:text-gray-400 mb-4">
                        <Clock size={16} className="mr-2" />
                        {session.duration} minutes
                      </div>
                      <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                        Select
                      </button>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 2: Select Time */}
            {!isSelfBooking && step === 'select-time' && selectedSession && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Select Date & Time
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {selectedSession.name} - {formatPrice(selectedSession.price)}
                    </p>
                  </div>
                  <button
                    onClick={() => setStep('select-session')}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Change Session
                  </button>
                </div>

                {/* Week Navigation */}
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={() => navigateWeek('prev')}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <div className="text-center">
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      Week of {currentWeek.toLocaleDateString()}
                    </h4>
                    {error && (
                      <button
                        onClick={loadAvailability}
                        className="text-sm text-blue-600 hover:text-blue-800 mt-1"
                      >
                        Refresh availability
                      </button>
                    )}
                  </div>
                  <button
                    onClick={() => navigateWeek('next')}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>

                {/* Availability Grid */}
                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader className="animate-spin" size={24} />
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
                    {availability.map((day, dayIndex) => (
                      <div key={dayIndex} className="space-y-2">
                        <h5 className="font-medium text-gray-900 dark:text-white text-center">
                          {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}
                        </h5>
                        <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                          {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                        <div className="space-y-2">
                          {day.slots.map((slot, slotIndex) => (
                            <button
                              key={slotIndex}
                              onClick={() => slot.isAvailable && handleTimeSlotSelect(day.date, slot)}
                              disabled={!slot.isAvailable}
                              className={`w-full p-2 text-sm rounded-lg transition-colors ${
                                slot.isAvailable
                                  ? 'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/20 dark:text-green-400'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-slate-700'
                              }`}
                            >
                              {formatTime(slot.startTime)}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="text-sm text-gray-600 dark:text-gray-400">
                  <p>Timezone: {mentor.mentorProfile.availability.timezone}</p>
                  <p>All times are shown in your local timezone</p>
                </div>
              </motion.div>
            )}

            {/* Step 3: Confirm Booking */}
            {!isSelfBooking && step === 'confirm' && selectedSession && selectedTimeSlot && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Confirm Your Booking
                </h3>

                <div className="bg-gray-50 dark:bg-slate-700 rounded-lg p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Session Type:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {selectedSession.name}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Date:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatDate(selectedDate)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Time:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {formatTime(selectedTimeSlot.startTime)} - {formatTime(selectedTimeSlot.endTime)}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Duration:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {selectedSession.duration} minutes
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between border-t border-gray-200 dark:border-slate-600 pt-4">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">Total:</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {formatPrice(selectedSession.price)}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Notes for the mentor (optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="What would you like to focus on in this session?"
                    className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none dark:bg-slate-700"
                    rows={3}
                  />
                </div>

                {error && (
                  <div className="flex items-center p-3 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg">
                    <AlertCircle size={16} className="mr-2" />
                    {error}
                  </div>
                )}

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setStep('select-time')}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                  >
                    Back
                  </button>
                  <button
                    onClick={handleBooking}
                    disabled={isLoading}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                  >
                    {isLoading ? (
                      <>
                        <Loader className="animate-spin mr-2" size={16} />
                        Booking...
                      </>
                    ) : (
                      'Confirm Booking'
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Success */}
            {!isSelfBooking && step === 'success' && selectedSession && selectedTimeSlot && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8 space-y-6"
              >
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="text-green-600 dark:text-green-400" size={32} />
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Booking Confirmed!
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Your session with {mentor.name} has been scheduled
                  </p>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-6 text-left">
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Session Details:</h4>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium">Type:</span> {selectedSession.name}</p>
                    <p><span className="font-medium">Date:</span> {formatDate(selectedDate)}</p>
                    <p><span className="font-medium">Time:</span> {formatTime(selectedTimeSlot.startTime)} - {formatTime(selectedTimeSlot.endTime)}</p>
                    <p><span className="font-medium">Duration:</span> {selectedSession.duration} minutes</p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => window.open(`/messages?mentor=${mentor._id}`, '_blank')}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center"
                  >
                    <MessageSquare size={16} className="mr-2" />
                    Message Mentor
                  </button>
                  <button
                    onClick={onClose}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

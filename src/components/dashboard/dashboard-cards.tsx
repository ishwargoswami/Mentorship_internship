import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  MessageSquare, 
  TrendingUp, 
  Clock, 
  Star,
  Users,
  Award,
  Target
} from 'lucide-react';

interface DashboardCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color: 'blue' | 'purple' | 'green' | 'orange' | 'pink' | 'teal';
}

const DashboardCard = ({ title, value, subtitle, icon, trend, color }: DashboardCardProps) => {
  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
    pink: 'from-pink-500 to-pink-600',
    teal: 'from-teal-500 to-teal-600',
  };

  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100"
    >
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 bg-gradient-to-r ${colorClasses[color]} rounded-xl flex items-center justify-center text-white`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center space-x-1 text-sm ${
            trend.isPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            <TrendingUp size={16} className={trend.isPositive ? '' : 'rotate-180'} />
            <span>{trend.value}</span>
          </div>
        )}
      </div>
      
      <div>
        <h3 className="text-2xl font-bold text-gray-900 mb-1">{value}</h3>
        <p className="text-gray-600 font-medium mb-1">{title}</p>
        <p className="text-gray-500 text-sm">{subtitle}</p>
      </div>
    </motion.div>
  );
};

interface UpcomingSessionProps {
  mentor: string;
  mentorImage: string;
  time: string;
  topic: string;
  type: 'video' | 'call';
}

const UpcomingSessionCard = ({ mentor, mentorImage, time, topic, type }: UpcomingSessionProps) => {
  return (
    <motion.div
      whileHover={{ x: 5 }}
      className="bg-white p-4 rounded-xl border border-gray-200 hover:shadow-md transition-all duration-200"
    >
      <div className="flex items-center space-x-3">
        <img
          src={mentorImage}
          alt={mentor}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div className="flex-1 min-w-0">
          <h4 className="font-semibold text-gray-900 truncate">{mentor}</h4>
          <p className="text-sm text-gray-600 truncate">{topic}</p>
          <div className="flex items-center space-x-2 mt-1">
            <Clock size={12} className="text-gray-400" />
            <span className="text-xs text-gray-500">{time}</span>
            <span className={`text-xs px-2 py-1 rounded-full ${
              type === 'video' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
            }`}>
              {type === 'video' ? 'Video' : 'Call'}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const DashboardCards = () => {
  const stats = [
    {
      title: 'Total Sessions',
      value: '24',
      subtitle: 'This month',
      icon: <Calendar size={20} />,
      trend: { value: '+12%', isPositive: true },
      color: 'blue' as const,
    },
    {
      title: 'Messages',
      value: '156',
      subtitle: 'Unread: 3',
      icon: <MessageSquare size={20} />,
      trend: { value: '+8%', isPositive: true },
      color: 'purple' as const,
    },
    {
      title: 'Progress Score',
      value: '89%',
      subtitle: 'Goals completed',
      icon: <Target size={20} />,
      trend: { value: '+15%', isPositive: true },
      color: 'green' as const,
    },
    {
      title: 'Average Rating',
      value: '4.9',
      subtitle: 'From mentors',
      icon: <Star size={20} />,
      color: 'orange' as const,
    },
    {
      title: 'Learning Hours',
      value: '48',
      subtitle: 'This month',
      icon: <Clock size={20} />,
      trend: { value: '+22%', isPositive: true },
      color: 'pink' as const,
    },
    {
      title: 'Network Size',
      value: '12',
      subtitle: 'Active mentors',
      icon: <Users size={20} />,
      trend: { value: '+2', isPositive: true },
      color: 'teal' as const,
    },
  ];

  const upcomingSessions = [
    {
      mentor: 'Dr. Michael Torres',
      mentorImage: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150',
      time: 'Today, 2:00 PM',
      topic: 'Career Strategy Discussion',
      type: 'video' as const,
    },
    {
      mentor: 'Sarah Kim',
      mentorImage: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150',
      time: 'Tomorrow, 10:00 AM',
      topic: 'UX Design Portfolio Review',
      type: 'video' as const,
    },
    {
      mentor: 'Alex Rivera',
      mentorImage: 'https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=150',
      time: 'Friday, 3:30 PM',
      topic: 'Data Science Interview Prep',
      type: 'call' as const,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <DashboardCard {...stat} />
          </motion.div>
        ))}
      </div>

      {/* Upcoming Sessions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.6 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Upcoming Sessions</h3>
          <motion.button
            whileHover={{ scale: 1.05 }}
            className="text-blue-600 hover:text-blue-700 font-medium text-sm"
          >
            View All
          </motion.button>
        </div>
        
        <div className="space-y-4">
          {upcomingSessions.map((session, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.7 + index * 0.1 }}
            >
              <UpcomingSessionCard {...session} />
            </motion.div>
          ))}
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-200"
        >
          Schedule New Session
        </motion.button>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.9 }}
        className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6"
      >
        <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Achievements</h3>
        
        <div className="space-y-4">
          {[
            { title: 'Completed 10 Sessions', description: 'Milestone achieved!', icon: Award, color: 'text-yellow-600' },
            { title: 'Positive Feedback', description: 'From Dr. Michael Torres', icon: Star, color: 'text-blue-600' },
            { title: 'Goal Progress', description: '80% of monthly target reached', icon: Target, color: 'text-green-600' },
          ].map((achievement, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors duration-200">
              <div className={`w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center ${achievement.color}`}>
                <achievement.icon size={16} />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">{achievement.title}</h4>
                <p className="text-sm text-gray-600">{achievement.description}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};
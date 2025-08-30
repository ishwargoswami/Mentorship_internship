import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, MessageCircle, Award, Video, CheckCircle, Clock, User } from 'lucide-react';
import { cn } from '../../utils/cn';

interface ActivityItem {
  id: string;
  type: 'session' | 'message' | 'achievement' | 'goal';
  title: string;
  description: string;
  time: string;
  mentor?: string;
  status?: 'completed' | 'upcoming' | 'in-progress';
}

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'session':
      return <Video size={16} />;
    case 'message':
      return <MessageCircle size={16} />;
    case 'achievement':
      return <Award size={16} />;
    case 'goal':
      return <CheckCircle size={16} />;
    default:
      return <Clock size={16} />;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case 'session':
      return 'from-blue-500 to-blue-600';
    case 'message':
      return 'from-green-500 to-green-600';
    case 'achievement':
      return 'from-yellow-500 to-orange-500';
    case 'goal':
      return 'from-purple-500 to-purple-600';
    default:
      return 'from-gray-500 to-gray-600';
  }
};

const ActivityItem = ({ activity, index }: { activity: ActivityItem; index: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="flex items-start space-x-4 p-4 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 rounded-xl transition-colors"
    >
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br text-white flex-shrink-0",
        getActivityColor(activity.type)
      )}>
        {getActivityIcon(activity.type)}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h4 className="font-semibold text-neutral-900 dark:text-white text-sm">
              {activity.title}
            </h4>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm mt-1">
              {activity.description}
            </p>
            {activity.mentor && (
              <div className="flex items-center space-x-1 mt-2">
                <User size={12} className="text-neutral-500" />
                <span className="text-xs text-neutral-500">{activity.mentor}</span>
              </div>
            )}
          </div>
          <div className="flex flex-col items-end space-y-1">
            <span className="text-xs text-neutral-500">{activity.time}</span>
            {activity.status && (
              <span className={cn(
                "px-2 py-1 rounded-full text-xs font-medium",
                activity.status === 'completed' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                activity.status === 'upcoming' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
              )}>
                {activity.status}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export const ActivityFeed = () => {
  const activities: ActivityItem[] = [
    {
      id: '1',
      type: 'session',
      title: 'Completed 1-on-1 Session',
      description: 'React Performance Optimization deep dive',
      time: '2 hours ago',
      mentor: 'Dr. Michael Torres',
      status: 'completed'
    },
    {
      id: '2',
      type: 'achievement',
      title: 'Goal Achievement Unlocked',
      description: 'Successfully completed System Design fundamentals',
      time: '5 hours ago',
      status: 'completed'
    },
    {
      id: '3',
      type: 'message',
      title: 'New Message Received',
      description: 'Sarah shared resources for your upcoming interview',
      time: '1 day ago',
      mentor: 'Sarah Kim'
    },
    {
      id: '4',
      type: 'session',
      title: 'Upcoming Session',
      description: 'Product Strategy & User Research session',
      time: 'Tomorrow 3:00 PM',
      mentor: 'Sarah Kim',
      status: 'upcoming'
    },
    {
      id: '5',
      type: 'goal',
      title: 'New Goal Created',
      description: 'Master Machine Learning algorithms in 4 weeks',
      time: '2 days ago'
    },
    {
      id: '6',
      type: 'message',
      title: 'Session Notes Shared',
      description: 'Alex shared detailed notes from your last session',
      time: '3 days ago',
      mentor: 'Alex Rivera'
    }
  ];

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800">
      <div className="p-6 border-b border-neutral-200 dark:border-neutral-800">
        <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Recent Activity</h2>
        <p className="text-neutral-600 dark:text-neutral-400 text-sm mt-1">
          Your latest learning progress and interactions
        </p>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
          {activities.map((activity, index) => (
            <ActivityItem key={activity.id} activity={activity} index={index} />
          ))}
        </div>
      </div>
      
      <div className="p-4 border-t border-neutral-200 dark:border-neutral-800">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full text-center text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium text-sm transition-colors"
        >
          View All Activity
        </motion.button>
      </div>
    </div>
  );
};

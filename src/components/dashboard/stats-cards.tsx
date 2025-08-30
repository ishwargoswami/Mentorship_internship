import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Users, Calendar, MessageCircle, Award, Clock, Star } from 'lucide-react';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  trend?: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
  gradient: string;
  description?: string;
}

const StatCard = ({ title, value, change, trend, icon, gradient, description }: StatCardProps) => {
  return (
    <motion.div
      whileHover={{ 
        y: -4,
        boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
      }}
      className="bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br text-white",
          gradient
        )}>
          {icon}
        </div>
        
        {change !== undefined && (
          <div className={cn(
            "flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium",
            trend === 'up' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
            trend === 'down' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
            'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
          )}>
            {trend === 'up' && <TrendingUp size={12} />}
            {trend === 'down' && <TrendingDown size={12} />}
            <span>{change > 0 ? '+' : ''}{change}%</span>
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <h3 className="text-2xl font-bold text-neutral-900 dark:text-white">{value}</h3>
        <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">{title}</p>
        {description && (
          <p className="text-xs text-neutral-500 dark:text-neutral-500">{description}</p>
        )}
      </div>
    </motion.div>
  );
};

export const StatsCards = () => {
  const stats = [
    {
      title: 'Total Sessions',
      value: 24,
      change: 12,
      trend: 'up' as const,
      icon: <Calendar size={20} />,
      gradient: 'from-blue-500 to-blue-600',
      description: 'This month'
    },
    {
      title: 'Active Mentors',
      value: 3,
      change: 0,
      trend: 'stable' as const,
      icon: <Users size={20} />,
      gradient: 'from-purple-500 to-purple-600',
      description: 'Currently working with'
    },
    {
      title: 'Messages Sent',
      value: 156,
      change: 23,
      trend: 'up' as const,
      icon: <MessageCircle size={20} />,
      gradient: 'from-green-500 to-green-600',
      description: 'Last 7 days'
    },
    {
      title: 'Goals Achieved',
      value: 8,
      change: 14,
      trend: 'up' as const,
      icon: <Award size={20} />,
      gradient: 'from-orange-500 to-red-500',
      description: 'This quarter'
    },
    {
      title: 'Hours Learned',
      value: '42.5h',
      change: 8,
      trend: 'up' as const,
      icon: <Clock size={20} />,
      gradient: 'from-teal-500 to-cyan-500',
      description: 'This month'
    },
    {
      title: 'Avg. Rating',
      value: 4.8,
      change: 2,
      trend: 'up' as const,
      icon: <Star size={20} />,
      gradient: 'from-yellow-500 to-orange-500',
      description: 'From mentors'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          <StatCard {...stat} />
        </motion.div>
      ))}
    </div>
  );
};

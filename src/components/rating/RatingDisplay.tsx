import React from 'react';
import { Star, MessageSquare, User, Calendar } from 'lucide-react';
import StarRating from './StarRating';
import { motion } from 'framer-motion';

interface Rating {
  _id: string;
  overallRating: number;
  review?: string;
  rater: {
    _id: string;
    name: string;
    avatar: string;
    role: 'mentor' | 'mentee';
  };
  session: {
    _id: string;
    title: string;
    scheduledAt: string;
  };
  categoryRatings?: Record<string, number>;
  createdAt: string;
}

interface RatingStats {
  averageRating: number;
  totalRatings: number;
  ratingDistribution: Record<number, number>;
}

interface RatingDisplayProps {
  ratings: Rating[];
  stats: RatingStats;
  variant?: 'compact' | 'detailed' | 'summary';
  className?: string;
}

export const RatingDisplay: React.FC<RatingDisplayProps> = ({
  ratings,
  stats,
  variant = 'detailed',
  className = ''
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInHours < 24 * 7) {
      return `${Math.floor(diffInHours / 24)}d ago`;
    } else {
      return formatDate(dateString);
    }
  };

  if (variant === 'summary') {
    return (
      <div className={`${className}`}>
        <div className="flex items-center space-x-2">
          <StarRating rating={stats.averageRating} readonly size="md" />
          <span className="text-sm font-medium text-gray-900 dark:text-white">
            {stats.averageRating.toFixed(1)}
          </span>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            ({stats.totalRatings} {stats.totalRatings === 1 ? 'review' : 'reviews'})
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`space-y-3 ${className}`}>
        {/* Stats Summary */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <StarRating rating={stats.averageRating} readonly size="lg" />
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {stats.averageRating.toFixed(1)}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {stats.totalRatings} reviews
              </div>
            </div>
          </div>
          
          {/* Rating Distribution */}
          <div className="space-y-1">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = stats.ratingDistribution[rating] || 0;
              const percentage = stats.totalRatings > 0 ? (count / stats.totalRatings) * 100 : 0;
              
              return (
                <div key={rating} className="flex items-center space-x-2 text-xs">
                  <span className="w-3">{rating}</span>
                  <Star size={12} className="text-yellow-400 fill-yellow-400" />
                  <div className="w-16 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-yellow-400 transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <span className="w-6 text-gray-500">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Reviews */}
        {ratings.slice(0, 2).map((rating) => (
          <div key={rating._id} className="p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
            <div className="flex items-start space-x-3">
              <img
                src={rating.rater.avatar}
                alt={rating.rater.name}
                className="w-8 h-8 rounded-full"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {rating.rater.name}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                      {rating.rater.role}
                    </span>
                  </div>
                  <StarRating rating={rating.overallRating} readonly size="sm" />
                </div>
                {rating.review && (
                  <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 line-clamp-2">
                    {rating.review}
                  </p>
                )}
                <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>{rating.session.title}</span>
                  <span>{formatTimeAgo(rating.createdAt)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Detailed variant
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Overall Stats */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-gray-900 dark:text-white">
                {stats.averageRating.toFixed(1)}
              </div>
              <StarRating rating={stats.averageRating} readonly size="lg" />
              <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {stats.totalRatings} {stats.totalRatings === 1 ? 'review' : 'reviews'}
              </div>
            </div>
          </div>
          
          {/* Rating Distribution */}
          <div className="space-y-2">
            {[5, 4, 3, 2, 1].map((rating) => {
              const count = stats.ratingDistribution[rating] || 0;
              const percentage = stats.totalRatings > 0 ? (count / stats.totalRatings) * 100 : 0;
              
              return (
                <div key={rating} className="flex items-center space-x-3 text-sm">
                  <span className="w-4">{rating}</span>
                  <Star size={14} className="text-yellow-400 fill-yellow-400" />
                  <div className="w-24 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-yellow-400"
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.5, delay: rating * 0.1 }}
                    />
                  </div>
                  <span className="w-8 text-gray-500 text-xs">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Individual Reviews */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
          <MessageSquare size={20} />
          <span>Reviews</span>
        </h3>
        
        {ratings.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
            <p>No reviews yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {ratings.map((rating) => (
              <motion.div
                key={rating._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 border border-gray-200 dark:border-slate-700 rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex items-start space-x-4">
                  <img
                    src={rating.rater.avatar}
                    alt={rating.rater.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {rating.rater.name}
                        </span>
                        <span className="text-sm text-gray-500 dark:text-gray-400 capitalize">
                          {rating.rater.role}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <StarRating rating={rating.overallRating} readonly size="sm" />
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          {formatTimeAgo(rating.createdAt)}
                        </span>
                      </div>
                    </div>
                    
                    {rating.review && (
                      <p className="text-gray-700 dark:text-gray-300 mb-3">
                        {rating.review}
                      </p>
                    )}
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Calendar size={14} />
                        <span>{rating.session.title}</span>
                      </div>
                      <span>•</span>
                      <span>{formatDate(rating.session.scheduledAt)}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RatingDisplay;


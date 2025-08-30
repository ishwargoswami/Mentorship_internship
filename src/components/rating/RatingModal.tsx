import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, ThumbsUp, MessageSquare, User, Clock } from 'lucide-react';
import StarRating from './StarRating';
import { api } from '../../services/api';

interface RatingModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: {
    _id: string;
    title: string;
    duration: number;
    scheduledAt: string;
    mentor: {
      _id: string;
      name: string;
      avatar: string;
    };
    mentee: {
      _id: string;
      name: string;
      avatar: string;
    };
  };
  userRole: 'mentor' | 'mentee';
  onRatingSubmitted?: (rating: any) => void;
}

const ratingCategories = {
  mentor: [
    { key: 'expertise', label: 'Technical Expertise', icon: Star },
    { key: 'communication', label: 'Communication', icon: MessageSquare },
    { key: 'helpfulness', label: 'Helpfulness', icon: ThumbsUp },
    { key: 'punctuality', label: 'Punctuality', icon: Clock }
  ],
  mentee: [
    { key: 'engagement', label: 'Engagement', icon: User },
    { key: 'preparation', label: 'Preparation', icon: Star },
    { key: 'communication', label: 'Communication', icon: MessageSquare },
    { key: 'punctuality', label: 'Punctuality', icon: Clock }
  ]
};

export const RatingModal: React.FC<RatingModalProps> = ({
  isOpen,
  onClose,
  session,
  userRole,
  onRatingSubmitted
}) => {
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [overallRating, setOverallRating] = useState<number>(0);
  const [review, setReview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const targetRole = userRole === 'mentor' ? 'mentee' : 'mentor';
  const targetUser = userRole === 'mentor' ? session.mentee : session.mentor;
  const categories = ratingCategories[targetRole];

  const handleCategoryRating = (category: string, rating: number) => {
    const newRatings = { ...ratings, [category]: rating };
    setRatings(newRatings);
    
    // Calculate overall rating as average of category ratings
    const categoryRatings = Object.values(newRatings);
    if (categoryRatings.length > 0) {
      const average = categoryRatings.reduce((sum, r) => sum + r, 0) / categoryRatings.length;
      setOverallRating(Math.round(average * 10) / 10);
    }
  };

  const handleSubmit = async () => {
    if (overallRating === 0) {
      setError('Please provide at least one rating');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const ratingData = {
        sessionId: session._id,
        targetUserId: targetUser._id,
        overallRating,
        categoryRatings: ratings,
        review: review.trim(),
        raterRole: userRole
      };

      const response = await api.submitRating(ratingData);
      
      if (response.status === 'success') {
        onRatingSubmitted?.(response.data);
        onClose();
        
        // Reset form
        setRatings({});
        setOverallRating(0);
        setReview('');
      } else {
        setError(response.message || 'Failed to submit rating');
      }
    } catch (error) {
      console.error('Error submitting rating:', error);
      setError('Failed to submit rating. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-slate-700">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Rate Your Session
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  Share your experience with {targetUser.name}
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              {/* Session Info */}
              <div className="bg-gray-50 dark:bg-slate-700 rounded-lg p-4 mb-6">
                <div className="flex items-center space-x-4">
                  <img
                    src={targetUser.avatar}
                    alt={targetUser.name}
                    className="w-12 h-12 rounded-full"
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {session.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      with {targetUser.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                      {formatDate(session.scheduledAt)} • {session.duration} minutes
                    </p>
                  </div>
                </div>
              </div>

              {/* Overall Rating */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Overall Rating
                </label>
                <div className="flex items-center space-x-4">
                  <StarRating
                    rating={overallRating}
                    onRatingChange={setOverallRating}
                    size="lg"
                  />
                  {overallRating > 0 && (
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">
                      {overallRating.toFixed(1)}
                    </span>
                  )}
                </div>
              </div>

              {/* Category Ratings */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Detailed Ratings
                </label>
                <div className="space-y-4">
                  {categories.map((category) => {
                    const IconComponent = category.icon;
                    return (
                      <div key={category.key} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <IconComponent size={16} className="text-gray-500" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {category.label}
                          </span>
                        </div>
                        <StarRating
                          rating={ratings[category.key] || 0}
                          onRatingChange={(rating) => handleCategoryRating(category.key, rating)}
                          size="md"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Review */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Written Review (Optional)
                </label>
                <textarea
                  value={review}
                  onChange={(e) => setReview(e.target.value)}
                  placeholder={`Share your thoughts about the session with ${targetUser.name}...`}
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none dark:bg-slate-700 dark:text-white"
                  rows={4}
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {review.length}/500 characters
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg text-sm">
                  {error}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end space-x-4 p-6 border-t border-gray-200 dark:border-slate-700">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={isSubmitting || overallRating === 0}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Star size={16} />
                    <span>Submit Rating</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default RatingModal;


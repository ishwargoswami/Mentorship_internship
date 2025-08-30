import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, MapPin, Video, MessageCircle, Heart, ExternalLink, Award, Zap, UserPlus } from 'lucide-react';
import { cn } from '../utils/cn';

interface MentorCardAdvancedProps {
  id: string;
  name: string;
  title: string;
  company: string;
  expertise: string[];
  rating: number;
  reviews: number;
  location: string;
  price: number;
  image: string;
  availableSlots: number;
  description: string;
  languages?: string[];
  responseTime?: string;
  successRate?: number;
  onBook?: () => void;
  onConnect?: () => void;
  showConnectButton?: boolean;
}

export const MentorCardAdvanced = (mentor: MentorCardAdvancedProps) => {
  const [isLiked, setIsLiked] = useState(false);
  const [isHovered, setIsHovered] = useState(false);



  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ y: -2 }}
      className="group relative bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200 dark:border-neutral-800 overflow-hidden cursor-pointer transition-all duration-300"
    >

      
      {/* Header Section */}
      <div className="relative p-6 pb-4">
        <div className="flex items-start space-x-4">
          {/* Avatar with Status */}
          <div className="relative">
            <motion.img
              whileHover={{ scale: 1.1 }}
              src={mentor.image}
              alt={mentor.name}
              className="w-16 h-16 rounded-2xl object-cover shadow-lg"
            />
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-white dark:border-neutral-900 rounded-full" />
            {mentor.availableSlots <= 2 && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full" />
            )}
          </div>

          {/* Basic Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-lg text-neutral-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {mentor.name}
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400 text-sm font-medium">
                  {mentor.title}
                </p>
                <p className="text-neutral-500 dark:text-neutral-500 text-sm">
                  {mentor.company}
                </p>
              </div>
              
              {/* Like Button */}
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsLiked(!isLiked);
                }}
                className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <Heart 
                  size={18} 
                  className={cn(
                    "transition-colors",
                    isLiked ? "text-red-500 fill-red-500" : "text-neutral-400"
                  )}
                />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Rating and Stats */}
        <div className="flex items-center space-x-4 mt-4">
          <div className="flex items-center space-x-1">
            <Star size={14} className="text-yellow-500 fill-yellow-500" />
            <span className="text-sm font-semibold text-neutral-900 dark:text-white">{mentor.rating}</span>
            <span className="text-xs text-neutral-500">({mentor.reviews})</span>
          </div>
          
          <div className="flex items-center space-x-1 text-neutral-500">
            <MapPin size={12} />
            <span className="text-xs">{mentor.location}</span>
          </div>

          {mentor.responseTime && (
            <div className="flex items-center space-x-1 text-green-600">
              <Zap size={12} />
              <span className="text-xs">{mentor.responseTime}</span>
            </div>
          )}
        </div>
      </div>

      {/* Expertise Tags */}
      <div className="px-6 pb-4">
        <div className="flex flex-wrap gap-2">
          {mentor.expertise.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="px-3 py-1 bg-blue-50 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 text-xs font-medium rounded-full border border-blue-200 dark:border-blue-800"
            >
              {skill}
            </span>
          ))}
          {mentor.expertise.length > 3 && (
            <span className="px-3 py-1 bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 text-xs font-medium rounded-full">
              +{mentor.expertise.length - 3} more
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      <div className="px-6 pb-4">
        <p className="text-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 leading-relaxed">
          {mentor.description}
        </p>
      </div>

      {/* Stats Row */}
      <div className="px-6 pb-4">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-lg font-bold text-neutral-900 dark:text-white">{mentor.availableSlots}</div>
            <div className="text-xs text-neutral-500">Slots Available</div>
          </div>
          {mentor.successRate && (
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">{mentor.successRate}%</div>
              <div className="text-xs text-neutral-500">Success Rate</div>
            </div>
          )}
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">₹{(mentor.price * 80).toLocaleString('en-IN')}</div>
            <div className="text-xs text-neutral-500">Per Hour</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-6 pt-0">
        <div className="flex space-x-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={(e) => {
              e.stopPropagation();
              console.log('Book button clicked, onBook handler:', mentor.onBook);
              mentor.onBook?.();
            }}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl font-semibold text-sm hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
          >
            <Video size={16} />
            <span>Book Session</span>
          </motion.button>
          
          {mentor.showConnectButton && mentor.onConnect && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={(e) => {
                e.stopPropagation();
                console.log('Connect button clicked, onConnect handler:', mentor.onConnect);
                mentor.onConnect?.();
              }}
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 px-4 rounded-xl font-semibold text-sm hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <UserPlus size={16} />
              <span>Connect</span>
            </motion.button>
          )}
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="p-3 bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 rounded-xl hover:bg-neutral-200 dark:hover:bg-neutral-700 transition-colors"
          >
            <MessageCircle size={16} />
          </motion.button>
        </div>
      </div>

      {/* Premium Badge */}
      {mentor.rating >= 4.8 && (
        <div className="absolute top-4 right-4">
          <div className="bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
            <Award size={12} />
            <span>PRO</span>
          </div>
        </div>
      )}
    </motion.div>
  );
};

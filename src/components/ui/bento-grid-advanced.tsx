import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Video, MessageSquare, Calendar, Users, BookOpen, Award, Clock, Star, ArrowRight, Play, Zap } from 'lucide-react';
import { cn } from '../../utils/cn';

interface BentoGridItemProps {
  className?: string;
  title: string;
  description: string;
  header?: React.ReactNode;
  icon: React.ReactNode;
  gradient: string;
}

const BentoGridItem = ({ className, title, description, header, icon, gradient }: BentoGridItemProps) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ 
        y: -8,
        boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
      }}
      className={cn(
        "group relative overflow-hidden rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 p-6 transition-all duration-300",
        className
      )}
    >
      {/* Background Gradient */}
      <div className={cn(
        "absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 bg-gradient-to-br",
        gradient
      )} />
      
      {/* Header with Animation */}
      <div className="relative z-10 mb-4 overflow-hidden rounded-2xl">
        {header}
      </div>
      
      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center space-x-3 mb-3">
          <motion.div 
            animate={{ 
              rotate: isHovered ? 360 : 0,
              scale: isHovered ? 1.1 : 1 
            }}
            transition={{ duration: 0.3 }}
            className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br text-white",
              gradient
            )}
          >
            {icon}
          </motion.div>
          <div className="flex-1">
            <h3 className="font-bold text-neutral-900 dark:text-white text-lg group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {title}
            </h3>
          </div>
          <motion.div
            animate={{ x: isHovered ? 5 : 0 }}
            className="opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <ArrowRight size={20} className="text-blue-600 dark:text-blue-400" />
          </motion.div>
        </div>
        <p className="text-neutral-600 dark:text-neutral-400 text-sm leading-relaxed">
          {description}
        </p>
      </div>
    </motion.div>
  );
};

export const BentoGridAdvanced = ({ className, children }: { className?: string; children?: React.ReactNode }) => {
  return (
    <div className={cn("grid md:auto-rows-[22rem] grid-cols-1 md:grid-cols-4 gap-6 max-w-7xl mx-auto", className)}>
      {children}
    </div>
  );
};

export const BentoGridAdvancedFeatures = () => {
  const items = [
    {
      title: "AI-Powered Matching",
      description: "Our advanced algorithm connects you with mentors who perfectly align with your goals, experience level, and learning style.",
      header: (
        <div className="flex items-center justify-center h-full bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/50 dark:to-pink-900/50 rounded-2xl p-6">
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
              <Zap size={32} className="text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full animate-pulse" />
          </div>
        </div>
      ),
      className: "md:col-span-2",
      icon: <Zap size={20} />,
      gradient: "from-purple-500 to-pink-500",
    },
    {
      title: "Smart Scheduling",
      description: "Intelligent calendar integration that finds the perfect time for both you and your mentor across different time zones.",
      header: (
        <div className="flex items-center justify-center h-full bg-gradient-to-br from-green-100 to-blue-100 dark:from-green-900/50 dark:to-blue-900/50 rounded-2xl">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          >
            <Calendar size={48} className="text-green-600" />
          </motion.div>
        </div>
      ),
      className: "md:col-span-2",
      icon: <Calendar size={20} />,
      gradient: "from-green-500 to-blue-500",
    },
    {
      title: "HD Video Calls",
      description: "Crystal clear video conferencing with screen sharing, recording, and real-time collaboration tools.",
      header: (
        <div className="flex items-center justify-center h-full bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-blue-900/50 dark:to-indigo-900/50 rounded-2xl p-4">
          <div className="relative">
            <div className="w-20 h-14 bg-gray-900 rounded-lg flex items-center justify-center">
              <Play size={24} className="text-white ml-1" />
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
          </div>
        </div>
      ),
      className: "md:col-span-1",
      icon: <Video size={20} />,
      gradient: "from-blue-500 to-indigo-500",
    },
    {
      title: "Real-time Chat",
      description: "Instant messaging with file sharing, code snippets, and collaborative whiteboards.",
      header: (
        <div className="flex items-center justify-center h-full bg-gradient-to-br from-orange-100 to-red-100 dark:from-orange-900/50 dark:to-red-900/50 rounded-2xl p-4">
          <div className="space-y-2 w-full max-w-32">
            <motion.div 
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="bg-orange-300 h-3 rounded-full w-3/4"
            />
            <motion.div 
              animate={{ x: [0, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
              className="bg-red-300 h-3 rounded-full w-1/2 ml-auto"
            />
            <motion.div 
              animate={{ x: [0, 5, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 1 }}
              className="bg-orange-300 h-3 rounded-full w-2/3"
            />
          </div>
        </div>
      ),
      className: "md:col-span-1",
      icon: <MessageSquare size={20} />,
      gradient: "from-orange-500 to-red-500",
    },
    {
      title: "Progress Analytics",
      description: "Comprehensive tracking of your learning journey with detailed insights and milestone celebrations.",
      header: (
        <div className="flex items-center justify-center h-full bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-900/50 dark:to-cyan-900/50 rounded-2xl p-4">
          <div className="flex space-x-1">
            {[40, 60, 80, 45, 70].map((height, i) => (
              <motion.div
                key={i}
                animate={{ 
                  height: [height, height + 20, height],
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity, 
                  delay: i * 0.2 
                }}
                className="w-3 bg-teal-500 rounded-full"
                style={{ height: height }}
              />
            ))}
          </div>
        </div>
      ),
      className: "md:col-span-1",
      icon: <BookOpen size={20} />,
      gradient: "from-teal-500 to-cyan-500",
    },
    {
      title: "Flexible Sessions",
      description: "Choose from quick 15-minute calls, deep-dive sessions, or ongoing mentorship programs tailored to your needs.",
      header: (
        <div className="flex items-center justify-center h-full bg-gradient-to-br from-yellow-100 to-orange-100 dark:from-yellow-900/50 dark:to-orange-900/50 rounded-2xl">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Clock size={48} className="text-yellow-600" />
          </motion.div>
        </div>
      ),
      className: "md:col-span-1",
      icon: <Clock size={20} />,
      gradient: "from-yellow-500 to-orange-500",
    },
    {
      title: "Verified Experts",
      description: "All mentors undergo rigorous vetting including background checks, skill assessments, and continuous performance monitoring.",
      header: (
        <div className="flex items-center justify-center h-full bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/50 dark:to-purple-900/50 rounded-2xl p-4">
          <div className="relative">
            <Star size={48} className="text-indigo-600" />
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 border-2 border-indigo-400 rounded-full"
            />
          </div>
        </div>
      ),
      className: "md:col-span-2",
      icon: <Star size={20} />,
      gradient: "from-indigo-500 to-purple-500",
    },
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-neutral-900 dark:text-white mb-6">
            Everything You Need to
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent"> Excel</span>
          </h2>
          <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto leading-relaxed">
            Our cutting-edge platform provides all the advanced tools and features you need for transformative mentorship experiences.
          </p>
        </motion.div>

        <BentoGridAdvanced>
          {items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <BentoGridItem
                title={item.title}
                description={item.description}
                header={item.header}
                className={item.className}
                icon={item.icon}
                gradient={item.gradient}
              />
            </motion.div>
          ))}
        </BentoGridAdvanced>
      </div>
    </section>
  );
};

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Users, MessageCircle, Calendar } from 'lucide-react';
import { GlobeFallback } from './globe-fallback';
import { cn } from '../../utils/cn';

export const HeroAdvanced = () => {
  return (
    <div className="relative w-full min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center">
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32">


          {/* Main Section - Headlines with Globe Side by Side */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-16"
          >
            {/* Left Side - Headlines and Subtitle */}
            <div className="space-y-8">
              {/* Main Headlines */}
              <div className="text-left">
                <div className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 dark:text-white mb-4 leading-tight">
                  Find Your Perfect Mentor
                </div>
                <div className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-6">
                  <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                    Accelerate Your Growth
                  </span>
                </div>
              </div>

              {/* Subtitle Text */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.8 }}
                className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl"
              >
                Connect with industry experts, accelerate your growth, and achieve your goals with personalized 1-on-1 mentorship that transforms careers.
              </motion.p>
            </div>

            {/* Right Side - Globe */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 1.0 }}
              className="flex justify-center lg:justify-end"
            >
              <div className="w-96 h-96">
                <GlobeFallback />
              </div>
            </motion.div>
          </motion.div>

          {/* Bottom Section - CTA Buttons and Stats */}
          <div className="text-center">
            {/* Enhanced CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.2 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16"
            >
              <motion.button
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
                }}
                whileTap={{ scale: 0.95 }}
                className="group relative bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 flex items-center space-x-2 shadow-2xl"
              >
                <span>Find a Mentor</span>
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </motion.div>

            {/* Enhanced Stats with Glass Morphism */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.4 }}
              className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto"
            >
              {[
                { icon: Users, stat: '10,000+', label: 'Active Mentors', color: 'from-blue-500 to-cyan-500' },
                { icon: MessageCircle, stat: '50,000+', label: 'Sessions Completed', color: 'from-purple-500 to-pink-500' },
                { icon: Calendar, stat: '95%', label: 'Success Rate', color: 'from-green-500 to-emerald-500' },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 shadow-xl"
                >
                  <div className={cn(
                    "inline-flex items-center justify-center w-14 h-14 rounded-xl mb-4 bg-gradient-to-r",
                    item.color
                  )}>
                    <item.icon size={28} className="text-white" />
                  </div>
                  <div className="text-3xl font-bold text-slate-900 dark:text-white mb-1">{item.stat}</div>
                  <div className="text-slate-600 dark:text-slate-300 font-medium">{item.label}</div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Floating Elements */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-blue-500/20 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-10 w-32 h-32 bg-purple-500/20 rounded-full blur-xl animate-pulse delay-1000"></div>
          <div className="absolute bottom-20 left-1/3 w-24 h-24 bg-indigo-500/20 rounded-full blur-xl animate-pulse delay-2000"></div>
        </div>
    </div>
  );
};

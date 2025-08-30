import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, X, Navigation, Map, Compass } from 'lucide-react';
import { AccessGuide } from './AccessGuide';

export const NavigationHelp = () => {
  const [showGuide, setShowGuide] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      {/* Floating Help Button */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className="fixed bottom-6 left-6 z-40"
      >
        <motion.button
          onClick={() => setIsExpanded(!isExpanded)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        >
          <HelpCircle size={24} />
        </motion.button>

        {/* Expanded Help Menu */}
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="absolute bottom-16 left-0 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-600 p-4 w-72"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900 dark:text-white">Need Help?</h3>
              <button
                onClick={() => setIsExpanded(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  setShowGuide(true);
                  setIsExpanded(false);
                }}
                className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <Map className="text-blue-600" size={20} />
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">Platform Guide</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Learn how to navigate all features</div>
                </div>
              </button>

              <div className="border-t border-gray-200 dark:border-slate-600 pt-3">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Quick Access:</div>
                <div className="space-y-2">
                  <a
                    href="/dashboard"
                    className="block text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  >
                    → Dashboard & Analytics
                  </a>
                  <a
                    href="/mentors"
                    className="block text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  >
                    → Find Mentors
                  </a>
                  <a
                    href="/messages"
                    className="block text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  >
                    → Messages & Chat
                  </a>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/30 p-3 rounded-lg">
                <div className="text-sm text-blue-800 dark:text-blue-200">
                  <div className="font-medium mb-1">Demo Login:</div>
                  <div className="font-mono text-xs">john@example.com</div>
                  <div className="font-mono text-xs">password</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Access Guide Modal */}
      <AccessGuide
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
      />
    </>
  );
};

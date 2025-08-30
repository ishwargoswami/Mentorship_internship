import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Home, 
  Users, 
  MessageSquare, 
  Calendar, 
  BarChart3, 
  User,
  Search,
  Bell,
  Settings,
  BookOpen,
  Award,
  TrendingUp,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

interface AccessGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AccessGuide: React.FC<AccessGuideProps> = ({ isOpen, onClose }) => {
  const [activeSection, setActiveSection] = useState('navigation');

  const navigationGuide = {
    navigation: {
      title: 'Main Navigation',
      description: 'Access all major features from the top navigation bar',
      items: [
        {
          icon: Home,
          title: 'Home',
          path: '/',
          description: 'Landing page with platform overview'
        },
        {
          icon: Users,
          title: 'Find Mentors',
          path: '/mentors',
          description: 'Browse and search for mentors with advanced filters'
        },
        {
          icon: BarChart3,
          title: 'Dashboard',
          path: '/dashboard',
          description: 'Your personal dashboard with stats and progress (Login required)'
        },
        {
          icon: MessageSquare,
          title: 'Messages',
          path: '/messages',
          description: 'Chat with your mentors and manage conversations (Login required)'
        }
      ]
    },
    dashboard: {
      title: 'Dashboard Features',
      description: 'Access from /dashboard after logging in',
      items: [
        {
          icon: BarChart3,
          title: 'Overview',
          description: 'View your stats, progress charts, and activity feed'
        },
        {
          icon: Calendar,
          title: 'Sessions',
          description: 'Manage upcoming, completed, and scheduled mentorship sessions'
        },
        {
          icon: MessageSquare,
          title: 'Messages',
          description: 'Quick access to your conversations'
        },
        {
          icon: TrendingUp,
          title: 'Progress',
          description: 'Track your learning progress and achievements'
        },
        {
          icon: User,
          title: 'Profile',
          description: 'Manage your profile settings and preferences'
        },
        {
          icon: Settings,
          title: 'Settings',
          description: 'Platform settings and account preferences'
        }
      ]
    },
    features: {
      title: 'Key Features',
      description: 'Available throughout the platform',
      items: [
        {
          icon: Search,
          title: 'Advanced Search',
          description: 'Filter mentors by price, skills, location, rating, and availability'
        },
        {
          icon: Calendar,
          title: 'Booking System',
          description: 'Schedule sessions directly with mentors using the 3-step booking process'
        },
        {
          icon: MessageSquare,
          title: 'Enhanced Messaging',
          description: 'Send text, voice, files, and images. Schedule sessions in chat'
        },
        {
          icon: Bell,
          title: 'Smart Notifications',
          description: 'Get notified about messages, sessions, achievements, and updates'
        },
        {
          icon: Award,
          title: 'Progress Tracking',
          description: 'Monitor your learning journey and celebrate achievements'
        },
        {
          icon: User,
          title: 'Profile Management',
          description: 'Complete mentor/mentee profiles with ratings and reviews'
        }
      ]
    }
  };

  const quickLinks = [
    { title: 'Try Demo Login', path: 'Login with: john@example.com / password', action: 'demo' },
    { title: 'Browse Mentors', path: '/mentors', action: 'navigate' },
    { title: 'Access Dashboard', path: '/dashboard', action: 'navigate' },
    { title: 'Start Messaging', path: '/messages', action: 'navigate' }
  ];

  const handleQuickAction = (action: string, path: string) => {
    if (action === 'demo') {
      // This would trigger the auth modal with demo credentials
      alert('Click the "Sign In" button in the top navigation and use:\nEmail: john@example.com\nPassword: password');
    } else if (action === 'navigate') {
      window.location.href = path;
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">Platform Navigation Guide</h2>
                    <p className="text-blue-100">Learn how to access all features and navigate the platform</p>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="flex h-[600px]">
                {/* Sidebar */}
                <div className="w-64 bg-gray-50 dark:bg-slate-700 border-r border-gray-200 dark:border-slate-600 p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Sections</h3>
                  <div className="space-y-2">
                    {Object.entries(navigationGuide).map(([key, section]) => (
                      <button
                        key={key}
                        onClick={() => setActiveSection(key)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                          activeSection === key
                            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-600'
                        }`}
                      >
                        {section.title}
                      </button>
                    ))}
                  </div>

                  {/* Quick Links */}
                  <div className="mt-8">
                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Quick Actions</h4>
                    <div className="space-y-2">
                      {quickLinks.map((link, index) => (
                        <button
                          key={index}
                          onClick={() => handleQuickAction(link.action, link.path)}
                          className="w-full text-left px-3 py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors flex items-center justify-between"
                        >
                          <span>{link.title}</span>
                          <ExternalLink size={14} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 p-6 overflow-y-auto">
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                      {navigationGuide[activeSection as keyof typeof navigationGuide].title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {navigationGuide[activeSection as keyof typeof navigationGuide].description}
                    </p>
                  </div>

                  <div className="grid gap-4">
                    {navigationGuide[activeSection as keyof typeof navigationGuide].items.map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg p-4 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                            <item.icon className="text-blue-600 dark:text-blue-400" size={20} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-semibold text-gray-900 dark:text-white">
                                {item.title}
                              </h4>
                              {'path' in item && (
                                <span className="text-sm text-gray-500 dark:text-gray-400 font-mono">
                                  {item.path}
                                </span>
                              )}
                            </div>
                            <p className="text-gray-600 dark:text-gray-400 mt-1">
                              {item.description}
                            </p>
                            {'path' in item && (
                              <button
                                onClick={() => {
                                  window.location.href = item.path;
                                  onClose();
                                }}
                                className="mt-2 inline-flex items-center space-x-1 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                              >
                                <span>Go to {item.title}</span>
                                <ChevronRight size={14} />
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 dark:bg-slate-700 px-6 py-4 border-t border-gray-200 dark:border-slate-600">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">💡 Tip:</span> Most features require authentication. 
                    Use the demo credentials to explore all features.
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">Demo Login:</span>
                    <code className="px-2 py-1 bg-gray-200 dark:bg-slate-600 rounded text-xs">
                      john@example.com
                    </code>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

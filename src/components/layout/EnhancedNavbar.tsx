import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  LogOut, 
  Settings, 
  BookOpen, 
  MessageSquare, 
  Calendar,
  Bell,
  Search,
  Menu,
  X,
  Home,
  Users,
  HelpCircle,
  Target
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { RoleBasedAuthModal } from '../auth/RoleBasedAuthModal';
import { AccessGuide } from '../ui/AccessGuide';

interface EnhancedNavbarProps {
  onSearch?: (query: string) => void;
  showSearch?: boolean;
}

export const EnhancedNavbar: React.FC<EnhancedNavbarProps> = ({ 
  onSearch, 
  showSearch = false 
}) => {
  const { user, logout } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAccessGuide, setShowAccessGuide] = useState(false);

  const handleAuthClick = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  // Get role-based navigation items
  const getNavItems = () => {
    const baseItems = [
      { name: 'Home', href: '/', icon: Home },
    ];

    if (!user) {
      return [
        ...baseItems,
        { name: 'Find Mentors', href: '/mentors', icon: Users },
      ];
    }

    // Role-based navigation
    if (user.role === 'mentor') {
      return [
        { name: 'Dashboard', href: '/mentor-dashboard', icon: BookOpen },
      ];
    } else if (user.role === 'mentee') {
      return [
        ...baseItems,
        { name: 'Find Mentors', href: '/mentors', icon: Users },
        { name: 'Dashboard', href: '/mentee-dashboard', icon: BookOpen },
        { name: 'Messages', href: '/messages', icon: MessageSquare },
        { name: 'My Goals', href: '/goals', icon: Target },
      ];
    }

    return baseItems;
  };

  const navItems = getNavItems();

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="fixed top-0 left-0 right-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-slate-700"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center space-x-2"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">M</span>
              </div>
              <span className="text-xl font-bold text-gray-900 dark:text-white">MentorMe</span>
            </motion.div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              {navItems.map((item) => (
                <motion.a
                  key={item.name}
                  href={item.href}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center space-x-1 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200 font-medium"
                >
                  <item.icon size={16} />
                  <span>{item.name}</span>
                </motion.a>
              ))}
            </div>

            {/* Search Bar */}
            {showSearch && (
              <div className="hidden md:flex flex-1 max-w-md mx-8">
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Search mentors, skills, companies..."
                    className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-slate-800 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-700 transition-all duration-200"
                  />
                </div>
              </div>
            )}

            {/* Right Side Actions */}
            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  {/* Quick Actions */}
                  <div className="hidden md:flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowAccessGuide(true)}
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                      title="Platform Guide"
                    >
                      <HelpCircle size={18} />
                    </motion.button>
                    {/* Messages - Always available for all users */}
                    <motion.a
                      href="/messages"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200 relative"
                      title="Messages"
                    >
                      <MessageSquare size={18} />
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
                    </motion.a>
                    
                    {/* Role-specific quick actions */}
                    {user.role === 'mentee' && (
                      <>
                        <motion.a
                          href="/calendar"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                          title="Calendar"
                        >
                          <Calendar size={18} />
                        </motion.a>
                        <motion.a
                          href="/goals"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                          title="My Goals"
                        >
                          <Target size={18} />
                        </motion.a>
                      </>
                    )}
                  </div>

                  {/* User Menu */}
                  <div className="relative">
                    <motion.button
                      onClick={() => setShowUserMenu(!showUserMenu)}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors duration-200"
                    >
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <span className="hidden md:block text-sm font-medium text-gray-700 dark:text-gray-300">
                        {user.name}
                      </span>
                    </motion.button>

                    {/* User Dropdown */}
                    <AnimatePresence>
                      {showUserMenu && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: 10 }}
                          className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-slate-600 py-2"
                        >
                          <div className="px-4 py-2 border-b border-gray-200 dark:border-slate-600">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                          </div>
                          
                          <div className="py-2">
                            <a
                              href="/profile"
                              className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700"
                            >
                              <User size={16} />
                              <span>Profile</span>
                            </a>
                            <a
                              href={user.role === 'mentor' ? '/mentor-dashboard' : '/mentee-dashboard'}
                              className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700"
                            >
                              <BookOpen size={16} />
                              <span>Dashboard</span>
                            </a>
                            <a
                              href="/settings"
                              className="flex items-center space-x-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700"
                            >
                              <Settings size={16} />
                              <span>Settings</span>
                            </a>
                          </div>
                          
                          <div className="border-t border-gray-200 dark:border-slate-600 py-2">
                            <button
                              onClick={handleLogout}
                              className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                            >
                              <LogOut size={16} />
                              <span>Sign out</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                /* Auth Buttons */
                <div className="hidden md:flex items-center space-x-3">
                  <motion.button
                    onClick={() => handleAuthClick('login')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium transition-colors duration-200"
                  >
                    Sign In
                  </motion.button>
                  <motion.button
                    onClick={() => handleAuthClick('signup')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-200"
                  >
                    Get Started
                  </motion.button>
                </div>
              )}

              {/* Mobile Menu Button */}
              <motion.button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="md:hidden p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                {showMobileMenu ? <X size={24} /> : <Menu size={24} />}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {showMobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-700"
            >
              <div className="px-4 py-6 space-y-4">
                {/* Mobile Search */}
                {showSearch && (
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      placeholder="Search mentors..."
                      className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-slate-800 border-0 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                {/* Mobile Navigation */}
                <div className="space-y-2">
                  {navItems.map((item) => (
                    <a
                      key={item.name}
                      href={item.href}
                      className="flex items-center space-x-3 px-3 py-2 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                    >
                      <item.icon size={20} />
                      <span className="font-medium">{item.name}</span>
                    </a>
                  ))}
                </div>

                {/* Mobile Auth */}
                {!user && (
                  <div className="space-y-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <button
                      onClick={() => handleAuthClick('login')}
                      className="w-full px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors duration-200"
                    >
                      Sign In
                    </button>
                    <button
                      onClick={() => handleAuthClick('signup')}
                      className="w-full px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
                    >
                      Get Started
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Auth Modal */}
      <RoleBasedAuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />

      {/* Access Guide Modal */}
      <AccessGuide
        isOpen={showAccessGuide}
        onClose={() => setShowAccessGuide(false)}
      />
    </>
  );
};

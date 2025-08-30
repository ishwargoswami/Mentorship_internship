import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, 
  User, 
  MessageCircle, 
  Calendar, 
  Settings, 
  Award, 
  BookOpen, 
  BarChart3,
  Bell,
  LogOut,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface SidebarItemProps {
  icon: React.ReactNode;
  label: string;
  isActive?: boolean;
  onClick: () => void;
  badge?: number;
}

const SidebarItem = ({ icon, label, isActive, onClick, badge }: SidebarItemProps) => {
  return (
    <motion.button
      whileHover={{ scale: 1.05, x: 5 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={cn(
        "relative flex items-center space-x-3 w-full p-3 rounded-xl transition-all duration-200 group",
        isActive 
          ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg" 
          : "text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-900 dark:hover:text-white"
      )}
    >
      <div className={cn(
        "flex items-center justify-center w-8 h-8 rounded-lg transition-colors",
        isActive ? "text-white" : "text-neutral-500 group-hover:text-neutral-700 dark:group-hover:text-neutral-300"
      )}>
        {icon}
      </div>
      <span className="font-medium">{label}</span>
      
      {badge && badge > 0 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold"
        >
          {badge > 99 ? '99+' : badge}
        </motion.div>
      )}
      
      {isActive && (
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute right-3"
        >
          <ChevronRight size={16} />
        </motion.div>
      )}
    </motion.button>
  );
};

interface FloatingSidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const FloatingSidebar = ({ activeTab, onTabChange }: FloatingSidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: <Home size={20} />, badge: 0 },
    { id: 'sessions', label: 'Sessions', icon: <Calendar size={20} />, badge: 2 },
    { id: 'messages', label: 'Messages', icon: <MessageCircle size={20} />, badge: 5 },
    { id: 'progress', label: 'Progress', icon: <BarChart3 size={20} />, badge: 0 },
    { id: 'achievements', label: 'Achievements', icon: <Award size={20} />, badge: 1 },
    { id: 'resources', label: 'Resources', icon: <BookOpen size={20} />, badge: 0 },
    { id: 'profile', label: 'Profile', icon: <User size={20} />, badge: 0 },
  ];

  const bottomItems = [
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} />, badge: 3 },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} />, badge: 0 },
  ];

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className={cn(
        "fixed left-4 top-4 bottom-4 z-50 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-xl border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl transition-all duration-300",
        isCollapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex flex-col h-full p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center space-x-2"
              >
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <Sparkles size={16} className="text-white" />
                </div>
                <span className="font-bold text-neutral-900 dark:text-white">Dashboard</span>
              </motion.div>
            )}
          </AnimatePresence>
          
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <motion.div
              animate={{ rotate: isCollapsed ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            >
              <ChevronRight size={16} className="text-neutral-500" />
            </motion.div>
          </motion.button>
        </div>

        {/* Main Menu */}
        <div className="flex-1 space-y-2">
          <AnimatePresence>
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mb-4"
              >
                <h3 className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider px-3">
                  Main Menu
                </h3>
              </motion.div>
            )}
          </AnimatePresence>

          {menuItems.map((item) => (
            <SidebarItem
              key={item.id}
              icon={item.icon}
              label={isCollapsed ? '' : item.label}
              isActive={activeTab === item.id}
              onClick={() => onTabChange(item.id)}
              badge={item.badge}
            />
          ))}
        </div>

        {/* Bottom Section */}
        <div className="space-y-2 pt-4 border-t border-neutral-200 dark:border-neutral-800">
          {bottomItems.map((item) => (
            <SidebarItem
              key={item.id}
              icon={item.icon}
              label={isCollapsed ? '' : item.label}
              isActive={activeTab === item.id}
              onClick={() => onTabChange(item.id)}
              badge={item.badge}
            />
          ))}
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center space-x-3 w-full p-3 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200"
          >
            <LogOut size={20} />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="font-medium"
                >
                  Logout
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Home, 
  User, 
  MessageSquare, 
  Calendar, 
  BookOpen, 
  Settings, 
  Bell,
  LogOut,
  Award,
  TrendingUp
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  className?: string;
}

export const Sidebar = ({ activeTab, onTabChange, className }: SidebarProps) => {
  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'messages', label: 'Messages', icon: MessageSquare, badge: 3 },
    { id: 'sessions', label: 'Sessions', icon: Calendar },
    { id: 'resources', label: 'Resources', icon: BookOpen },
    { id: 'achievements', label: 'Achievements', icon: Award },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: 5 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <motion.div
      initial={{ x: -300 }}
      animate={{ x: 0 }}
      className={cn(
        "w-64 bg-white border-r border-gray-200 h-full flex flex-col",
        className
      )}
    >
      {/* Logo */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">M</span>
          </div>
          <span className="text-xl font-bold text-gray-900">MentorMe</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <motion.button
            key={item.id}
            whileHover={{ x: 5 }}
            onClick={() => onTabChange(item.id)}
            className={cn(
              "w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-all duration-200",
              activeTab === item.id
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            )}
          >
            <div className="flex items-center space-x-3">
              <item.icon size={20} />
              <span className="font-medium">{item.label}</span>
            </div>
            {item.badge && (
              <span className={cn(
                "text-xs px-2 py-1 rounded-full font-bold",
                activeTab === item.id
                  ? "bg-white/20 text-white"
                  : "bg-red-500 text-white"
              )}>
                {item.badge}
              </span>
            )}
          </motion.button>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors duration-200 cursor-pointer">
          <img
            src="https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150"
            alt="Profile"
            className="w-10 h-10 rounded-full object-cover"
          />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 truncate">Sarah Chen</p>
            <p className="text-sm text-gray-500 truncate">Premium Member</p>
          </div>
        </div>
        
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full mt-3 flex items-center justify-center space-x-2 px-4 py-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
        >
          <LogOut size={16} />
          <span className="text-sm font-medium">Sign Out</span>
        </motion.button>
      </div>
    </motion.div>
  );
};
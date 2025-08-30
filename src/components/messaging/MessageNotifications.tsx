import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageSquare, User, FileText, Mic, Calendar } from 'lucide-react';
import { EnhancedMessage, User as UserType } from '../../services/api';
import { useRealTimeMessaging } from '../../hooks/useRealTimeMessaging';

interface MessageNotificationProps {
  message: EnhancedMessage;
  onClose: () => void;
  onClick?: () => void;
}

const MessageNotification: React.FC<MessageNotificationProps> = ({ 
  message, 
  onClose, 
  onClick 
}) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  const getMessagePreview = () => {
    switch (message.type) {
      case 'text':
        return message.content;
      case 'file':
        return `📎 ${message.fileInfo?.name || 'File'}`;
      case 'image':
        return `🖼️ Image`;
      case 'voice':
        return `🎤 Voice message (${message.voiceInfo?.duration}s)`;
      case 'session':
        return `📅 ${message.sessionInfo?.title || 'Session scheduled'}`;
      default:
        return 'New message';
    }
  };

  const getMessageIcon = () => {
    switch (message.type) {
      case 'file':
        return <FileText size={16} />;
      case 'voice':
        return <Mic size={16} />;
      case 'session':
        return <Calendar size={16} />;
      default:
        return <MessageSquare size={16} />;
    }
  };

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 300, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 300, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-gray-200 dark:border-slate-700 p-4 max-w-sm cursor-pointer hover:shadow-xl transition-shadow"
      onClick={onClick}
    >
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <img
            src={message.sender.avatar || '/default-avatar.png'}
            alt={message.sender.name}
            className="w-10 h-10 rounded-full object-cover"
          />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {message.sender.name}
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsVisible(false);
                setTimeout(onClose, 300);
              }}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X size={14} />
            </button>
          </div>
          
          <div className="flex items-center space-x-2 mb-2">
            <div className="text-blue-600 dark:text-blue-400">
              {getMessageIcon()}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
              {getMessagePreview()}
            </p>
          </div>
          
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(message.createdAt).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

interface MessageNotificationsProps {
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  maxNotifications?: number;
  excludeCurrentConversation?: string;
}

export const MessageNotifications: React.FC<MessageNotificationsProps> = ({
  position = 'top-right',
  maxNotifications = 3,
  excludeCurrentConversation
}) => {
  const [notifications, setNotifications] = useState<EnhancedMessage[]>([]);
  
  const { } = useRealTimeMessaging({
    onNewMessage: (message) => {
      // Don't show notification if it's from the current conversation
      if (excludeCurrentConversation && message.conversationId === excludeCurrentConversation) {
        return;
      }

      // Don't show notification for own messages
      if (message.sender._id === getCurrentUserId()) {
        return;
      }

      setNotifications(prev => {
        const newNotifications = [message, ...prev];
        return newNotifications.slice(0, maxNotifications);
      });
    }
  });

  const getCurrentUserId = () => {
    // This should get the current user ID from auth context
    return localStorage.getItem('userId') || '';
  };

  const removeNotification = (messageId: string) => {
    setNotifications(prev => prev.filter(n => n._id !== messageId));
  };

  const handleNotificationClick = (message: EnhancedMessage) => {
    // Navigate to conversation
    const url = `/messages?conversation=${message.conversationId}`;
    window.open(url, '_blank');
    removeNotification(message._id);
  };

  const getPositionClasses = () => {
    switch (position) {
      case 'top-left':
        return 'top-4 left-4';
      case 'bottom-right':
        return 'bottom-4 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      default:
        return 'top-4 right-4';
    }
  };

  return (
    <div className={`fixed ${getPositionClasses()} z-50 space-y-3`}>
      <AnimatePresence>
        {notifications.map((message) => (
          <MessageNotification
            key={message._id}
            message={message}
            onClose={() => removeNotification(message._id)}
            onClick={() => handleNotificationClick(message)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

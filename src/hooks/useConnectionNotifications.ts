import { useEffect, useCallback, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { webSocketService } from '../services/websocket';

interface ConnectionNotification {
  type: 'connection_request' | 'connection_accepted' | 'connection_rejected';
  connection: any;
  message: string;
}

interface UseConnectionNotificationsOptions {
  onNewConnectionRequest?: (notification: ConnectionNotification) => void;
  onConnectionAccepted?: (notification: ConnectionNotification) => void;
  onConnectionRejected?: (notification: ConnectionNotification) => void;
  onConnectionUpdate?: (notification: ConnectionNotification) => void;
}

export const useConnectionNotifications = (options: UseConnectionNotificationsOptions = {}) => {
  const { user } = useAuth();
  const [connectionRequests, setConnectionRequests] = useState<ConnectionNotification[]>([]);
  const [unreadConnectionCount, setUnreadConnectionCount] = useState(0);
  
  const {
    onNewConnectionRequest,
    onConnectionAccepted,
    onConnectionRejected,
    onConnectionUpdate
  } = options;

  const setupConnectionListeners = useCallback(() => {
    if (!webSocketService.isConnected()) return;

    // Handle new connection requests (for mentors)
    webSocketService.on('new-connection-request', (notification: ConnectionNotification) => {
      console.log('📨 New connection request received:', notification);
      
      setConnectionRequests(prev => [notification, ...prev]);
      setUnreadConnectionCount(prev => prev + 1);
      
      // Show notification
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('New Connection Request', {
          body: notification.message,
          icon: '/favicon.ico'
        });
      }
      
      onNewConnectionRequest?.(notification);
      onConnectionUpdate?.(notification);
    });

    // Handle connection accepted (for mentees)
    webSocketService.on('connection-accepted', (notification: ConnectionNotification) => {
      console.log('✅ Connection accepted:', notification);
      
      setConnectionRequests(prev => [notification, ...prev]);
      setUnreadConnectionCount(prev => prev + 1);
      
      // Show notification
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('Connection Accepted', {
          body: notification.message,
          icon: '/favicon.ico'
        });
      }
      
      onConnectionAccepted?.(notification);
      onConnectionUpdate?.(notification);
    });

    // Handle connection rejected (for mentees)
    webSocketService.on('connection-rejected', (notification: ConnectionNotification) => {
      console.log('❌ Connection rejected:', notification);
      
      setConnectionRequests(prev => [notification, ...prev]);
      setUnreadConnectionCount(prev => prev + 1);
      
      // Show notification
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('Connection Request Declined', {
          body: notification.message,
          icon: '/favicon.ico'
        });
      }
      
      onConnectionRejected?.(notification);
      onConnectionUpdate?.(notification);
    });

  }, [onNewConnectionRequest, onConnectionAccepted, onConnectionRejected, onConnectionUpdate]);

  // Initialize listeners when user is available
  useEffect(() => {
    if (!user) return;

    // Join user room for real-time notifications
    if (webSocketService.isConnected()) {
      webSocketService.emit('join-user-room', user._id);
      setupConnectionListeners();
    } else {
      // Wait for connection
      const handleConnect = () => {
        webSocketService.emit('join-user-room', user._id);
        setupConnectionListeners();
      };

      webSocketService.on('connect', handleConnect);
      
      return () => {
        webSocketService.off('connect', handleConnect);
      };
    }

    return () => {
      // Clean up listeners
      webSocketService.off('new-connection-request');
      webSocketService.off('connection-accepted');
      webSocketService.off('connection-rejected');
    };
  }, [user, setupConnectionListeners]);

  // Request notification permission
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const markAsRead = useCallback((notificationId: string) => {
    setConnectionRequests(prev => prev.filter(req => req.connection?._id !== notificationId));
    setUnreadConnectionCount(prev => Math.max(0, prev - 1));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setConnectionRequests([]);
    setUnreadConnectionCount(0);
  }, []);

  return {
    connectionRequests,
    unreadConnectionCount,
    markAsRead,
    clearAllNotifications
  };
};

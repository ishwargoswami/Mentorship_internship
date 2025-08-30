import { useState, useEffect, useCallback } from 'react';
import { connectionService, Connection, ConnectionRequest } from '../services/connectionService';
import { useAuth } from '../contexts/AuthContext';

interface UseConnectionsReturn {
  connections: Connection[];
  loading: boolean;
  error: string | null;
  
  // Connection lists
  receivedRequests: Connection[];
  sentRequests: Connection[];
  acceptedConnections: Connection[];
  pendingConnections: Connection[];
  
  // Actions
  sendConnectionRequest: (request: ConnectionRequest) => Promise<void>;
  acceptConnection: (connectionId: string, responseMessage?: string) => Promise<void>;
  rejectConnection: (connectionId: string, responseMessage?: string) => Promise<void>;
  cancelConnection: (connectionId: string) => Promise<void>;
  refreshConnections: () => Promise<void>;
  
  // Utilities
  hasConnectionWith: (userId: string) => Connection | null;
  getConnectionStats: () => any;
  
  // Real-time notifications
  notifications: any[];
  clearNotifications: () => void;
}

export const useConnections = (): UseConnectionsReturn => {
  const { user } = useAuth();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Initialize connection service when user changes
  useEffect(() => {
    if (user?._id) {
      console.log('🔌 Initializing connections for user:', user._id);
      connectionService.initialize(user._id);
    }
  }, [user?._id]);

  // Subscribe to connection updates
  useEffect(() => {
    const unsubscribe = connectionService.subscribe((updatedConnections) => {
      console.log('🔄 Connections updated:', updatedConnections.length);
      setConnections(updatedConnections);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Subscribe to real-time notifications
  useEffect(() => {
    const unsubscribe = connectionService.subscribeToNotifications((notification) => {
      console.log('🔔 New connection notification:', notification);
      setNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10 notifications
    });

    return unsubscribe;
  }, []);

  // Compute filtered connection lists
  const receivedRequests = user?._id 
    ? connectionService.getReceivedRequests(user._id)
    : [];

  const sentRequests = user?._id 
    ? connectionService.getSentRequests(user._id)
    : [];

  const acceptedConnections = user?._id 
    ? connectionService.getAcceptedConnections(user._id)
    : [];

  const pendingConnections = user?._id 
    ? connectionService.getPendingConnections(user._id)
    : [];

  // Action handlers
  const sendConnectionRequest = useCallback(async (request: ConnectionRequest) => {
    if (!user?._id) {
      throw new Error('User not authenticated');
    }

    setError(null);
    try {
      await connectionService.sendConnectionRequest(request);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to send connection request';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [user?._id]);

  const acceptConnection = useCallback(async (connectionId: string, responseMessage?: string) => {
    if (!user?._id) {
      throw new Error('User not authenticated');
    }

    setError(null);
    try {
      await connectionService.acceptConnection(connectionId, responseMessage);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to accept connection';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [user?._id]);

  const rejectConnection = useCallback(async (connectionId: string, responseMessage?: string) => {
    if (!user?._id) {
      throw new Error('User not authenticated');
    }

    setError(null);
    try {
      await connectionService.rejectConnection(connectionId, responseMessage);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to reject connection';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [user?._id]);

  const cancelConnection = useCallback(async (connectionId: string) => {
    if (!user?._id) {
      throw new Error('User not authenticated');
    }

    setError(null);
    try {
      await connectionService.cancelConnection(connectionId);
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to cancel connection';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [user?._id]);

  const refreshConnections = useCallback(async () => {
    if (!user?._id) return;

    setLoading(true);
    setError(null);
    try {
      await connectionService.getConnections();
    } catch (err: any) {
      setError(err.message || 'Failed to refresh connections');
    } finally {
      setLoading(false);
    }
  }, [user?._id]);

  // Utility functions
  const hasConnectionWith = useCallback((userId: string): Connection | null => {
    if (!user?._id) return null;
    return connectionService.hasConnectionWith(user._id, userId);
  }, [user?._id]);

  const getConnectionStats = useCallback(() => {
    if (!user?._id) return {};
    return connectionService.getConnectionStats(user._id);
  }, [user?._id, connections]);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    connections,
    loading,
    error,
    
    // Connection lists
    receivedRequests,
    sentRequests,
    acceptedConnections,
    pendingConnections,
    
    // Actions
    sendConnectionRequest,
    acceptConnection,
    rejectConnection,
    cancelConnection,
    refreshConnections,
    
    // Utilities
    hasConnectionWith,
    getConnectionStats,
    
    // Real-time notifications
    notifications,
    clearNotifications,
  };
};

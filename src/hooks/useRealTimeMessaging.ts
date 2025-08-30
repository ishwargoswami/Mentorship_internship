import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { api, Conversation, EnhancedMessage } from '../services/api';
import { webSocketService, MessageData } from '../services/websocket';

interface UseRealTimeMessagingOptions {
  autoConnect?: boolean;
  onNewMessage?: (message: EnhancedMessage) => void;
  onTyping?: (userId: string, isTyping: boolean) => void;
  onUserStatusChange?: (userId: string, status: 'online' | 'offline' | 'away') => void;
}

export const useRealTimeMessaging = (options: UseRealTimeMessagingOptions = {}) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [typingUsers, setTypingUsers] = useState<Map<string, string[]>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const {
    autoConnect = true,
    onNewMessage,
    onTyping,
    onUserStatusChange
  } = options;

  const listenersSetup = useRef(false);

  // Initialize WebSocket connection
  useEffect(() => {
    if (!user || !autoConnect) return;

    const initializeConnection = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Initialize WebSocket
        webSocketService.initialize(user._id);
        
        // Load initial conversations
        await loadConversations();
        
        // Set up event listeners
        if (!listenersSetup.current) {
          setupWebSocketListeners();
          listenersSetup.current = true;
        }

        setIsLoading(false);
      } catch (err) {
        console.error('Error initializing messaging:', err);
        setError('Failed to initialize messaging');
        setIsLoading(false);
      }
    };

    initializeConnection();

    return () => {
      if (autoConnect) {
        webSocketService.disconnect();
        listenersSetup.current = false;
      }
    };
  }, [user, autoConnect]);

  const setupWebSocketListeners = useCallback(() => {
    // Connection status
    webSocketService.on('connect', () => {
      console.log('WebSocket connected successfully');
      setIsConnected(true);
      setError(null);
    });

    webSocketService.on('disconnect', () => {
      setIsConnected(false);
    });

    webSocketService.on('error', (error) => {
      console.error('WebSocket error:', error);
      setError('Connection error occurred');
    });

    // Message events
    webSocketService.on('message:receive', (messageData: MessageData) => {
      const enhancedMessage: EnhancedMessage = {
        _id: messageData.id,
        conversationId: messageData.conversationId,
        sender: { _id: messageData.senderId } as any, // Will be populated
        content: messageData.content,
        type: messageData.type,
        fileInfo: messageData.fileInfo,
        voiceInfo: messageData.voiceInfo,
        sessionInfo: messageData.sessionInfo,
        reactions: [],
        readBy: messageData.readBy?.map(userId => ({ userId, readAt: new Date().toISOString() })) || [],
        deliveredTo: messageData.deliveredTo || [],
        isEdited: false,
        isDeleted: false,
        createdAt: messageData.timestamp,
        updatedAt: messageData.timestamp
      };

      // Update conversations
      setConversations(prev => prev.map(conv => {
        if (conv._id === messageData.conversationId) {
          return {
            ...conv,
            lastMessage: enhancedMessage,
            unreadCount: conv.unreadCount + 1,
            updatedAt: messageData.timestamp
          };
        }
        return conv;
      }));

      // Update total unread count
      setUnreadCount(prev => prev + 1);

      // Call callback
      onNewMessage?.(enhancedMessage);
    });

    // Typing events
    webSocketService.on('typing:update', (data) => {
      setTypingUsers(prev => {
        const newMap = new Map(prev);
        const conversationTyping = newMap.get(data.conversationId) || [];
        
        if (data.isTyping) {
          if (!conversationTyping.includes(data.userId)) {
            newMap.set(data.conversationId, [...conversationTyping, data.userId]);
          }
        } else {
          newMap.set(data.conversationId, conversationTyping.filter(id => id !== data.userId));
        }
        
        return newMap;
      });

      onTyping?.(data.userId, data.isTyping);
    });

    // Online status events
    webSocketService.on('user:online', (data) => {
      setOnlineUsers(prev => new Set([...prev, data.userId]));
      onUserStatusChange?.(data.userId, 'online');
    });

    webSocketService.on('user:offline', (data) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(data.userId);
        return newSet;
      });
      onUserStatusChange?.(data.userId, 'offline');
    });

  }, [onNewMessage, onTyping, onUserStatusChange]);

  const loadConversations = async () => {
    try {
      const response = await api.getConversations();
      if (response.status === 'success') {
        setConversations(response.data?.conversations || []);
        
        // Calculate total unread count
        const total = response.data?.conversations?.reduce(
          (sum, conv) => sum + conv.unreadCount, 0
        ) || 0;
        setUnreadCount(total);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
      throw error;
    }
  };

  const sendMessage = useCallback(async (
    conversationId: string,
    content: string,
    type: 'text' | 'file' | 'image' | 'voice' | 'session' = 'text',
    additionalData?: any
  ) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const messageData = {
        conversationId,
        content,
        type,
        ...additionalData
      };

      const response = await api.sendMessage(messageData);
      
      if (response.status === 'success') {
        const message = response.data?.message;
        if (message) {
          // Send via WebSocket for real-time delivery
          webSocketService.sendMessage({
            conversationId,
            senderId: user._id,
            receiverId: '', // Will be determined by backend
            content,
            type
          });

          // Update local conversations
          setConversations(prev => prev.map(conv => 
            conv._id === conversationId 
              ? { ...conv, lastMessage: message, updatedAt: message.createdAt }
              : conv
          ));

          return message;
        }
      }
      
      throw new Error('Failed to send message');
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }, [user]);

  const createConversation = useCallback(async (participantId: string) => {
    try {
      const response = await api.createConversation(participantId);
      
      if (response.status === 'success') {
        const conversation = response.data?.conversation;
        if (conversation) {
          setConversations(prev => [conversation, ...prev]);
          return conversation;
        }
      }
      
      throw new Error('Failed to create conversation');
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  }, []);

  const markConversationAsRead = useCallback(async (conversationId: string) => {
    try {
      await api.markConversationAsRead(conversationId);
      
      setConversations(prev => prev.map(conv => 
        conv._id === conversationId 
          ? { ...conv, unreadCount: 0 }
          : conv
      ));

      // Update total unread count
      setUnreadCount(prev => {
        const conversation = conversations.find(c => c._id === conversationId);
        return prev - (conversation?.unreadCount || 0);
      });
      
    } catch (error) {
      console.error('Error marking conversation as read:', error);
    }
  }, [conversations]);

  const startTyping = useCallback((conversationId: string) => {
    webSocketService.startTyping(conversationId);
  }, []);

  const stopTyping = useCallback((conversationId: string) => {
    webSocketService.stopTyping(conversationId);
  }, []);

  const joinConversation = useCallback((conversationId: string) => {
    webSocketService.joinConversation(conversationId);
  }, []);

  const leaveConversation = useCallback((conversationId: string) => {
    webSocketService.leaveConversation(conversationId);
  }, []);

  const uploadFile = useCallback(async (
    file: File,
    conversationId: string,
    onProgress?: (progress: number) => void
  ) => {
    try {
      return await webSocketService.uploadFile(file, conversationId, onProgress);
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }, []);

  const startVoiceRecording = useCallback(async () => {
    try {
      return await webSocketService.startVoiceRecording();
    } catch (error) {
      console.error('Error starting voice recording:', error);
      throw error;
    }
  }, []);

  const processVoiceRecording = useCallback(async (
    mediaRecorder: MediaRecorder,
    conversationId: string
  ) => {
    try {
      return await webSocketService.processVoiceRecording(mediaRecorder, conversationId);
    } catch (error) {
      console.error('Error processing voice recording:', error);
      throw error;
    }
  }, []);

  const searchMessages = useCallback(async (query: string, conversationId?: string) => {
    try {
      const response = await api.searchMessages(query, conversationId);
      if (response.status === 'success') {
        return response.data?.messages || [];
      }
      return [];
    } catch (error) {
      console.error('Error searching messages:', error);
      return [];
    }
  }, []);

  const addMessageReaction = useCallback(async (messageId: string, emoji: string) => {
    try {
      await api.addMessageReaction(messageId, emoji);
    } catch (error) {
      console.error('Error adding message reaction:', error);
      throw error;
    }
  }, []);

  const removeMessageReaction = useCallback(async (messageId: string, emoji: string) => {
    try {
      await api.removeMessageReaction(messageId, emoji);
    } catch (error) {
      console.error('Error removing message reaction:', error);
      throw error;
    }
  }, []);

  const editMessage = useCallback(async (messageId: string, content: string) => {
    try {
      const response = await api.editMessage(messageId, content);
      if (response.status === 'success') {
        return response.data?.message;
      }
      throw new Error('Failed to edit message');
    } catch (error) {
      console.error('Error editing message:', error);
      throw error;
    }
  }, []);

  const deleteMessage = useCallback(async (messageId: string) => {
    try {
      await api.deleteMessage(messageId);
    } catch (error) {
      console.error('Error deleting message:', error);
      throw error;
    }
  }, []);

  const getConnectionStatus = useCallback(() => {
    return webSocketService.getConnectionStatus();
  }, []);

  return {
    // State
    conversations,
    isConnected,
    unreadCount,
    onlineUsers,
    typingUsers,
    isLoading,
    error,

    // Actions
    sendMessage,
    createConversation,
    markConversationAsRead,
    startTyping,
    stopTyping,
    joinConversation,
    leaveConversation,
    uploadFile,
    startVoiceRecording,
    processVoiceRecording,
    searchMessages,
    addMessageReaction,
    removeMessageReaction,
    editMessage,
    deleteMessage,
    loadConversations,

    // Utils
    getConnectionStatus
  };
};

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Paperclip, 
  Smile, 
  Phone, 
  Video, 
  MoreVertical,
  Calendar,
  Search,
  Star,
  File,
  Image,
  Mic,
  MicOff,
  FileText,
  Download,
  ExternalLink,
  MessageSquare,
  Check,
  CheckCheck,
  Edit3,
  Trash2,
  Reply,
  Heart,
  ThumbsUp,
  Laugh,
  Angry,
  Sad,
  X,
  AlertCircle,
  Loader,
  Upload,
  Play,
  Pause
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { api, Conversation, EnhancedMessage, User } from '../../services/api';
import { webSocketService, MessageData } from '../../services/websocket';
import { SessionBookingModal } from '../booking/SessionBookingModal';

interface RealTimeMessagingProps {
  selectedConversationId?: string;
  selectedUserId?: string; // For starting new conversation
  onConversationSelect?: (conversationId: string) => void;
}

interface TypingUser {
  userId: string;
  name: string;
}

interface UploadProgress {
  file: File;
  progress: number;
  url?: string;
}

const EMOJI_REACTIONS = ['❤️', '👍', '😂', '😮', '😢', '😡'];

export const RealTimeMessaging: React.FC<RealTimeMessagingProps> = ({
  selectedConversationId,
  selectedUserId,
  onConversationSelect
}) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<string | null>(selectedConversationId || null);
  const [messages, setMessages] = useState<EnhancedMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [replyingTo, setReplyingTo] = useState<EnhancedMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<EnhancedMessage | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<'connected' | 'connecting' | 'disconnected' | 'fallback'>('connecting');
  const [showSessionBooking, setShowSessionBooking] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize WebSocket and load conversations
  useEffect(() => {
    if (!user) return;

    webSocketService.initialize(user._id);
    loadConversations();

    // Set up WebSocket event listeners
    setupWebSocketListeners();

    // Handle initial conversation selection
    if (selectedUserId && !selectedConversationId) {
      // Check if conversation already exists with this user
      const existingConversation = conversations.find(conv => 
        conv.participants.some(p => p._id === selectedUserId)
      );
      
      if (existingConversation) {
        console.log('📋 Found existing conversation:', existingConversation._id);
        setSelectedConversation(existingConversation._id);
      } else {
        console.log('🆕 Creating new conversation with user:', selectedUserId);
        handleStartConversationWithUser(selectedUserId);
      }
    }

    return () => {
      webSocketService.disconnect();
    };
  }, [user]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle conversation selection
  useEffect(() => {
    if (selectedConversation) {
      loadMessages(selectedConversation);
      webSocketService.joinConversation(selectedConversation);
      
      // Mark conversation as read
      api.markConversationAsRead(selectedConversation);
    }
  }, [selectedConversation]);

  const setupWebSocketListeners = useCallback(() => {
    // Message events
    webSocketService.on('message:receive', (messageData: MessageData) => {
      const enhancedMessage: EnhancedMessage = {
        _id: messageData.id,
        conversationId: messageData.conversationId,
        sender: { _id: messageData.senderId } as User, // Will be populated by API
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

      setMessages(prev => [...prev, enhancedMessage]);
      
      // Update conversation last message
      setConversations(prev => prev.map(conv => 
        conv._id === messageData.conversationId 
          ? { ...conv, lastMessage: enhancedMessage, updatedAt: messageData.timestamp }
          : conv
      ));
    });

    // Typing events
    webSocketService.on('typing:update', (data) => {
      if (data.conversationId === selectedConversation) {
        setTypingUsers(prev => {
          const filtered = prev.filter(u => u.userId !== data.userId);
          if (data.isTyping) {
            return [...filtered, { userId: data.userId, name: 'User' }]; // Name will be resolved
          }
          return filtered;
        });
      }
    });

    // Online status events
    webSocketService.on('user:online', (data) => {
      setOnlineUsers(prev => new Set([...prev, data.userId]));
    });

    webSocketService.on('user:offline', (data) => {
      setOnlineUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(data.userId);
        return newSet;
      });
    });

    // Connection events - refresh conversations when connections are accepted
    webSocketService.on('connection-accepted', (data) => {
      console.log('✅ Connection accepted - refreshing conversations:', data);
      // Refresh conversations list to show new conversation
      loadConversations();
    });

    // Connection status
    webSocketService.on('connect', () => {
      setConnectionStatus('connected');
    });

    webSocketService.on('disconnect', () => {
      setConnectionStatus('disconnected');
    });

  }, [selectedConversation]);

  const loadConversations = async () => {
    try {
      setIsLoading(true);
      console.log('📋 API: Fetching conversations');
      const response = await api.getConversations();
      
      if (response.status === 'success') {
        const conversations = response.data?.conversations || [];
        console.log('✅ Loaded', conversations.length, 'conversations');
        setConversations(conversations);
        
        // If we have conversations but no sample conversations were showing, clear them
        if (conversations.length === 0) {
          console.log('📭 No conversations found - user has no connected mentors/mentees yet');
        }
      } else {
        console.error('❌ Failed to load conversations:', response.message);
        setConversations([]);
      }
    } catch (error) {
      console.error('❌ Error loading conversations:', error);
      setConversations([]);
    } finally {
      setIsLoading(false);
    }
  };

  const generateSampleConversations = async () => {
    const sampleConversations: Conversation[] = [
      {
        _id: 'conv1',
        participants: [
          {
            _id: 'user1',
            name: 'Dr. Sarah Johnson',
            email: 'sarah@example.com',
            avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bb?w=150',
            role: 'mentor',
            createdAt: '2024-01-01T00:00:00Z'
          },
          user!
        ],
        type: 'direct',
        unreadCount: 2,
        isArchived: false,
        isMuted: false,
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: new Date().toISOString(),
        lastMessage: {
          _id: 'msg1',
          conversationId: 'conv1',
          sender: {
            _id: 'user1',
            name: 'Dr. Sarah Johnson',
            email: 'sarah@example.com',
            avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bb?w=150',
            role: 'mentor',
            createdAt: '2024-01-01T00:00:00Z'
          },
          content: 'Great progress on your React project! Ready for our session tomorrow?',
          type: 'text',
          reactions: [],
          readBy: [],
          deliveredTo: [],
          isEdited: false,
          isDeleted: false,
          createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
        }
      },
      {
        _id: 'conv2',
        participants: [
          {
            _id: 'user2',
            name: 'Alex Chen',
            email: 'alex@example.com',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
            role: 'mentor',
            createdAt: '2024-01-01T00:00:00Z'
          },
          user!
        ],
        type: 'direct',
        unreadCount: 0,
        isArchived: false,
        isMuted: false,
        createdAt: '2024-01-02T00:00:00Z',
        updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        lastMessage: {
          _id: 'msg2',
          conversationId: 'conv2',
          sender: user!,
          content: 'Thanks for the system design resources!',
          type: 'text',
          reactions: [],
          readBy: [],
          deliveredTo: [],
          isEdited: false,
          isDeleted: false,
          createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString()
        }
      }
    ];

    setConversations(sampleConversations);
  };

  const loadMessages = async (conversationId: string) => {
    try {
      setIsLoadingMessages(true);
      const response = await api.getConversation(conversationId);
      
      if (response.status === 'success') {
        setMessages(response.data?.messages || []);
      } else {
        // Generate sample messages
        generateSampleMessages(conversationId);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      generateSampleMessages(conversationId);
    } finally {
      setIsLoadingMessages(false);
    }
  };

  const generateSampleMessages = (conversationId: string) => {
    const sampleMessages: EnhancedMessage[] = [
      {
        _id: 'msg1',
        conversationId,
        sender: {
          _id: 'user1',
          name: 'Dr. Sarah Johnson',
          email: 'sarah@example.com',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bb?w=150',
          role: 'mentor',
          createdAt: '2024-01-01T00:00:00Z'
        },
        content: 'Hi! I reviewed your code and it looks great. Just a few suggestions for optimization.',
        type: 'text',
        reactions: [],
        readBy: [],
        deliveredTo: [],
        isEdited: false,
        isDeleted: false,
        createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString()
      },
      {
        _id: 'msg2',
        conversationId,
        sender: user!,
        content: 'Thank you! I\'d love to hear your suggestions.',
        type: 'text',
        reactions: [],
        readBy: [],
        deliveredTo: [],
        isEdited: false,
        isDeleted: false,
        createdAt: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 55 * 60 * 1000).toISOString()
      },
      {
        _id: 'msg3',
        conversationId,
        sender: {
          _id: 'user1',
          name: 'Dr. Sarah Johnson',
          email: 'sarah@example.com',
          avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bb?w=150',
          role: 'mentor',
          createdAt: '2024-01-01T00:00:00Z'
        },
        content: 'Great progress on your React project! Ready for our session tomorrow?',
        type: 'text',
        reactions: [
          {
            _id: 'react1',
            emoji: '👍',
            users: [user!],
            count: 1
          }
        ],
        readBy: [],
        deliveredTo: [],
        isEdited: false,
        isDeleted: false,
        createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString()
      }
    ];

    setMessages(sampleMessages);
  };

  const handleStartConversationWithUser = async (userId: string) => {
    try {
      console.log('📝 API: Creating conversation with participant:', userId);
      
      // Check if conversation already exists locally first
      const existingConversation = conversations.find(conv => 
        conv.participants.some(p => p._id === userId)
      );
      
      if (existingConversation) {
        console.log('📋 Using existing conversation:', existingConversation._id);
        setSelectedConversation(existingConversation._id);
        onConversationSelect?.(existingConversation._id);
        return;
      }
      
      const response = await api.createConversation(userId);
      if (response.status === 'success') {
        const newConversation = response.data?.conversation;
        if (newConversation) {
          // Check if this conversation already exists in our list (race condition prevention)
          const isDuplicate = conversations.some(conv => conv._id === newConversation._id);
          if (!isDuplicate) {
            console.log('✅ Adding new conversation to list:', newConversation._id);
            setConversations(prev => [newConversation, ...prev]);
          } else {
            console.log('⚠️ Conversation already exists in list, skipping duplicate');
          }
          setSelectedConversation(newConversation._id);
          onConversationSelect?.(newConversation._id);
        }
      }
    } catch (error) {
      console.error('❌ Error creating conversation:', error);
    }
  };

  const handleConversationSelect = (conversationId: string) => {
    setSelectedConversation(conversationId);
    onConversationSelect?.(conversationId);
    setReplyingTo(null);
    setEditingMessage(null);
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation || isSending) return;

    const messageContent = newMessage.trim();
    setNewMessage('');
    setIsSending(true);

    try {
      if (editingMessage) {
        // Edit existing message
        const response = await api.editMessage(editingMessage._id, messageContent);
        if (response.status === 'success') {
          setMessages(prev => prev.map(msg => 
            msg._id === editingMessage._id 
              ? { ...response.data!.message, isEdited: true }
              : msg
          ));
          setEditingMessage(null);
        }
      } else {
        // Send new message
        const messageData = {
          conversationId: selectedConversation,
          content: messageContent,
          type: 'text' as const,
          replyTo: replyingTo?._id
        };

        const response = await api.sendMessage(messageData);
        if (response.status === 'success') {
          const newMsg = response.data?.message;
          if (newMsg) {
            setMessages(prev => [...prev, newMsg]);
            
            // Update conversation
            setConversations(prev => prev.map(conv => 
              conv._id === selectedConversation 
                ? { ...conv, lastMessage: newMsg, updatedAt: newMsg.createdAt }
                : conv
            ));

            // Send via WebSocket for real-time delivery
            webSocketService.sendMessage({
              conversationId: selectedConversation,
              senderId: user!._id,
              receiverId: getCurrentParticipant()?._id || '',
              content: messageContent,
              type: 'text'
            });
          }
        }
        setReplyingTo(null);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setNewMessage(messageContent); // Restore message on error
    } finally {
      setIsSending(false);
    }
  };

  const handleTyping = (value: string) => {
    setNewMessage(value);

    if (!selectedConversation) return;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Start typing indicator
    if (value.trim()) {
      webSocketService.startTyping(selectedConversation);
    }

    // Stop typing after 1 second of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      webSocketService.stopTyping(selectedConversation);
    }, 1000);
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedConversation) return;

    try {
      setUploadProgress({ file, progress: 0 });

      const uploadResult = await webSocketService.uploadFile(
        file,
        selectedConversation,
        (progress) => {
          setUploadProgress(prev => prev ? { ...prev, progress } : null);
        }
      );

      setUploadProgress(prev => prev ? { ...prev, url: uploadResult.url, progress: 100 } : null);

      // Send file message
      const messageData = {
        conversationId: selectedConversation,
        content: '',
        type: file.type.startsWith('image/') ? 'image' as const : 'file' as const,
        fileInfo: uploadResult.fileInfo
      };

      const response = await api.sendMessage(messageData);
      if (response.status === 'success') {
        const newMsg = response.data?.message;
        if (newMsg) {
          setMessages(prev => [...prev, newMsg]);
          
          // Send via WebSocket
          webSocketService.sendMessage({
            conversationId: selectedConversation,
            senderId: user!._id,
            receiverId: getCurrentParticipant()?._id || '',
            content: '',
            type: messageData.type,
            fileInfo: uploadResult.fileInfo
          });
        }
      }

      setUploadProgress(null);
    } catch (error) {
      console.error('Error uploading file:', error);
      setUploadProgress(null);
    }

    // Clear file input
    event.target.value = '';
  };

  const startVoiceRecording = async () => {
    try {
      const recorder = await webSocketService.startVoiceRecording();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setRecordingTime(0);

      recorder.start();

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error starting voice recording:', error);
    }
  };

  const stopVoiceRecording = async () => {
    if (!mediaRecorder || !selectedConversation) return;

    try {
      setIsRecording(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }

      const voiceResult = await webSocketService.processVoiceRecording(
        mediaRecorder,
        selectedConversation
      );

      // Send voice message
      const messageData = {
        conversationId: selectedConversation,
        content: '',
        type: 'voice' as const,
        voiceInfo: {
          duration: voiceResult.duration,
          waveform: voiceResult.waveform,
          url: voiceResult.url,
          size: 0 // Will be set by backend
        }
      };

      const response = await api.sendMessage(messageData);
      if (response.status === 'success') {
        const newMsg = response.data?.message;
        if (newMsg) {
          setMessages(prev => [...prev, newMsg]);
          
          // Send via WebSocket
          webSocketService.sendMessage({
            conversationId: selectedConversation,
            senderId: user!._id,
            receiverId: getCurrentParticipant()?._id || '',
            content: '',
            type: 'voice',
            voiceInfo: messageData.voiceInfo
          });
        }
      }

      setMediaRecorder(null);
      setRecordingTime(0);
    } catch (error) {
      console.error('Error processing voice recording:', error);
      setIsRecording(false);
      setMediaRecorder(null);
      setRecordingTime(0);
    }
  };

  const handleMessageReaction = async (messageId: string, emoji: string) => {
    try {
      const message = messages.find(m => m._id === messageId);
      if (!message) return;

      const existingReaction = message.reactions.find(r => r.emoji === emoji);
      const userHasReacted = existingReaction?.users.some(u => u._id === user!._id);

      if (userHasReacted) {
        await api.removeMessageReaction(messageId, emoji);
      } else {
        await api.addMessageReaction(messageId, emoji);
      }

      // Update local state optimistically
      setMessages(prev => prev.map(msg => {
        if (msg._id !== messageId) return msg;

        const reactions = [...msg.reactions];
        const reactionIndex = reactions.findIndex(r => r.emoji === emoji);

        if (reactionIndex >= 0) {
          const reaction = reactions[reactionIndex];
          const userIndex = reaction.users.findIndex(u => u._id === user!._id);

          if (userIndex >= 0) {
            // Remove user's reaction
            reaction.users.splice(userIndex, 1);
            reaction.count--;
            if (reaction.count === 0) {
              reactions.splice(reactionIndex, 1);
            }
          } else {
            // Add user's reaction
            reaction.users.push(user!);
            reaction.count++;
          }
        } else {
          // Add new reaction
          reactions.push({
            _id: `react_${Date.now()}`,
            emoji,
            users: [user!],
            count: 1
          });
        }

        return { ...msg, reactions };
      }));

      setShowEmojiPicker(null);
    } catch (error) {
      console.error('Error handling message reaction:', error);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      await api.deleteMessage(messageId);
      setMessages(prev => prev.filter(msg => msg._id !== messageId));
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const getCurrentConversation = () => {
    return conversations.find(c => c._id === selectedConversation);
  };

  const getCurrentParticipant = () => {
    const conversation = getCurrentConversation();
    return conversation?.participants.find(p => p._id !== user?._id);
  };

  const getStatusColor = (userId: string) => {
    if (onlineUsers.has(userId)) return 'bg-green-500';
    return 'bg-gray-400';
  };

  const handleScheduleSession = () => {
    const participant = getCurrentParticipant();
    if (!participant) {
      console.error('No participant found for session booking');
      return;
    }
    
    // Prevent self-booking
    if (participant._id === user?._id) {
      alert('You cannot book a session with yourself. Please select a different mentor.');
      return;
    }
    
    // Only allow session booking if one of the participants is a mentor
    if (participant.role === 'mentor' || user?.role === 'mentor') {
      setShowSessionBooking(true);
    } else {
      alert('Session booking is only available between mentors and mentees');
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const filteredConversations = conversations.filter(conv => {
    const participant = conv.participants.find(p => p._id !== user?._id);
    return participant?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           conv.lastMessage?.content.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const currentConversation = getCurrentConversation();
  const currentParticipant = getCurrentParticipant();

  return (
    <div className="flex h-full bg-gray-50 dark:bg-slate-900">
      {/* Conversations Sidebar */}
      <div className="w-80 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Messages</h1>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${
                connectionStatus === 'connected' ? 'bg-green-500' :
                connectionStatus === 'connecting' ? 'bg-yellow-500' :
                connectionStatus === 'fallback' ? 'bg-blue-500' : 'bg-red-500'
              }`}></div>
              <span className="text-xs text-gray-500 capitalize">{connectionStatus}</span>
            </div>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-slate-700 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 transition-all duration-200"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center">
              <Loader className="animate-spin mx-auto mb-2" size={24} />
              <p className="text-gray-500">Loading conversations...</p>
            </div>
          ) : filteredConversations.length > 0 ? (
            filteredConversations.map((conversation) => {
              const participant = conversation.participants.find(p => p._id !== user?._id);
              const isSelected = selectedConversation === conversation._id;
              const hasTyping = typingUsers.some(u => u.userId === participant?._id);
              
              return (
                <motion.div
                  key={conversation._id}
                  whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
                  onClick={() => handleConversationSelect(conversation._id)}
                  className={`p-4 border-b border-gray-100 dark:border-slate-700 cursor-pointer transition-all duration-200 ${
                    isSelected ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700' : ''
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <img
                        src={participant?.avatar || '/default-avatar.png'}
                        alt={participant?.name || 'User'}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getStatusColor(participant?._id || '')} rounded-full border-2 border-white dark:border-slate-800`}></div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                          {participant?.name || 'Unknown User'}
                        </h3>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {conversation.lastMessage && formatTime(conversation.lastMessage.createdAt)}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 dark:text-gray-300 truncate">
                        {participant?.role || 'User'}
                      </p>
                      
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate flex-1">
                          {hasTyping ? (
                            <span className="text-blue-600 italic flex items-center">
                              <span className="animate-pulse">typing</span>
                              <span className="ml-1">...</span>
                            </span>
                          ) : (
                            conversation.lastMessage?.content || 'No messages yet'
                          )}
                        </p>
                        
                        {conversation.unreadCount > 0 && (
                          <div className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center ml-2">
                            {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          ) : (
            <div className="p-4 text-center text-gray-500">
              <MessageSquare size={48} className="mx-auto mb-4 opacity-50" />
              <p>No conversations found</p>
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-800">
        {currentConversation && currentParticipant ? (
          <>
            {/* Chat Header */}
            <div className="p-6 border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <img
                      src={currentParticipant.avatar || '/default-avatar.png'}
                      alt={currentParticipant.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getStatusColor(currentParticipant._id)} rounded-full border-2 border-white dark:border-slate-800`}></div>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {currentParticipant.name}
                    </h2>
                    <div className="flex items-center space-x-2">
                      <p className="text-gray-600 dark:text-gray-300">{currentParticipant.role}</p>
                      <div className="flex items-center space-x-1">
                        <Star size={14} className="text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-500 dark:text-gray-400">4.9</span>
                      </div>
                    </div>
                    {typingUsers.length > 0 && (
                      <p className="text-sm text-blue-600 italic">typing...</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                  >
                    <Phone size={20} />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                  >
                    <Video size={20} />
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-all duration-200"
                  >
                    <MoreVertical size={20} />
                  </motion.button>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {isLoadingMessages ? (
                <div className="flex items-center justify-center h-32">
                  <Loader className="animate-spin" size={24} />
                </div>
              ) : (
                <AnimatePresence>
                  {messages.map((message) => {
                    const isOwn = message.sender._id === user?._id;
                    
                    return (
                      <motion.div
                        key={message._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      >
                        <div className={`max-w-xs lg:max-w-md ${isOwn ? 'order-2' : 'order-1'}`}>
                          <div className="group relative">
                            {/* Message Content */}
                            <div className={`px-4 py-2 rounded-2xl ${
                              isOwn 
                                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
                                : 'bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white'
                            }`}>
                              {message.replyTo && (
                                <div className="mb-2 p-2 bg-black/10 dark:bg-white/10 rounded-lg text-sm">
                                  <p className="opacity-75">Replying to:</p>
                                  <p className="truncate">{message.replyTo.content}</p>
                                </div>
                              )}
                              
                              {message.type === 'text' ? (
                                <p className="text-sm">{message.content}</p>
                              ) : message.type === 'file' ? (
                                <div className="flex items-center space-x-2">
                                  <FileText size={20} />
                                  <div>
                                    <p className="text-sm font-medium">{message.fileInfo?.name}</p>
                                    <p className="text-xs opacity-75">{message.fileInfo?.size} bytes</p>
                                  </div>
                                  <button className="p-1 hover:bg-black/10 rounded">
                                    <Download size={16} />
                                  </button>
                                </div>
                              ) : message.type === 'image' ? (
                                <div>
                                  <img
                                    src={message.fileInfo?.url}
                                    alt={message.fileInfo?.name}
                                    className="max-w-full h-auto rounded-lg"
                                  />
                                </div>
                              ) : message.type === 'voice' ? (
                                <div className="flex items-center space-x-2">
                                  <button className="p-2 bg-black/10 dark:bg-white/10 rounded-full">
                                    <Play size={16} />
                                  </button>
                                  <div className="flex-1 flex items-center space-x-1">
                                    {message.voiceInfo?.waveform?.map((height, i) => (
                                      <div
                                        key={i}
                                        className="w-1 bg-current rounded-full"
                                        style={{ height: `${height * 20 + 4}px` }}
                                      />
                                    ))}
                                  </div>
                                  <span className="text-xs">{message.voiceInfo?.duration}s</span>
                                </div>
                              ) : null}

                              {message.isEdited && (
                                <p className="text-xs opacity-60 mt-1">edited</p>
                              )}
                            </div>

                            {/* Message Actions */}
                            <div className={`absolute top-0 ${isOwn ? '-left-20' : '-right-20'} opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1`}>
                              <button
                                onClick={() => setShowEmojiPicker(showEmojiPicker === message._id ? null : message._id)}
                                className="p-1 bg-white dark:bg-slate-700 shadow-lg rounded-full hover:bg-gray-50 dark:hover:bg-slate-600"
                              >
                                <Smile size={14} />
                              </button>
                              <button
                                onClick={() => setReplyingTo(message)}
                                className="p-1 bg-white dark:bg-slate-700 shadow-lg rounded-full hover:bg-gray-50 dark:hover:bg-slate-600"
                              >
                                <Reply size={14} />
                              </button>
                              {isOwn && (
                                <>
                                  <button
                                    onClick={() => {
                                      setEditingMessage(message);
                                      setNewMessage(message.content);
                                      messageInputRef.current?.focus();
                                    }}
                                    className="p-1 bg-white dark:bg-slate-700 shadow-lg rounded-full hover:bg-gray-50 dark:hover:bg-slate-600"
                                  >
                                    <Edit3 size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteMessage(message._id)}
                                    className="p-1 bg-white dark:bg-slate-700 shadow-lg rounded-full hover:bg-gray-50 dark:hover:bg-slate-600 text-red-600"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              )}
                            </div>

                            {/* Emoji Picker */}
                            {showEmojiPicker === message._id && (
                              <div className="absolute top-8 left-0 bg-white dark:bg-slate-700 shadow-lg rounded-lg p-2 flex space-x-1 z-10">
                                {EMOJI_REACTIONS.map(emoji => (
                                  <button
                                    key={emoji}
                                    onClick={() => handleMessageReaction(message._id, emoji)}
                                    className="p-1 hover:bg-gray-100 dark:hover:bg-slate-600 rounded text-lg"
                                  >
                                    {emoji}
                                  </button>
                                ))}
                                <button
                                  onClick={() => setShowEmojiPicker(null)}
                                  className="p-1 hover:bg-gray-100 dark:hover:bg-slate-600 rounded"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Reactions */}
                          {message.reactions.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {message.reactions.map(reaction => (
                                <button
                                  key={reaction._id}
                                  onClick={() => handleMessageReaction(message._id, reaction.emoji)}
                                  className="flex items-center space-x-1 bg-gray-100 dark:bg-slate-700 rounded-full px-2 py-1 text-xs hover:bg-gray-200 dark:hover:bg-slate-600"
                                >
                                  <span>{reaction.emoji}</span>
                                  <span>{reaction.count}</span>
                                </button>
                              ))}
                            </div>
                          )}

                          {/* Timestamp and Status */}
                          <div className={`flex items-center mt-1 space-x-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {formatTime(message.createdAt)}
                            </p>
                            {isOwn && (
                              <div className="flex items-center">
                                {message.deliveredTo.length > 0 ? (
                                  <CheckCheck size={12} className="text-blue-500" />
                                ) : (
                                  <Check size={12} className="text-gray-400" />
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply/Edit Bar */}
            {(replyingTo || editingMessage) && (
              <div className="px-6 py-2 bg-blue-50 dark:bg-blue-900/20 border-t border-blue-200 dark:border-blue-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-1 h-8 bg-blue-500 rounded"></div>
                    <div>
                      <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                        {editingMessage ? 'Editing message' : `Replying to ${replyingTo?.sender.name}`}
                      </p>
                      <p className="text-sm text-blue-700 dark:text-blue-300 truncate max-w-md">
                        {editingMessage ? editingMessage.content : replyingTo?.content}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setReplyingTo(null);
                      setEditingMessage(null);
                      setNewMessage('');
                    }}
                    className="p-1 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Upload Progress */}
            {uploadProgress && (
              <div className="px-6 py-2 bg-gray-50 dark:bg-slate-700 border-t border-gray-200 dark:border-slate-600">
                <div className="flex items-center space-x-3">
                  <Upload size={16} className="text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Uploading {uploadProgress.file.name}
                    </p>
                    <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-2 mt-1">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress.progress}%` }}
                      />
                    </div>
                  </div>
                  <span className="text-sm text-gray-500">{Math.round(uploadProgress.progress)}%</span>
                </div>
              </div>
            )}

            {/* Message Input */}
            <div className="p-6 border-t border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
              <div className="flex items-center space-x-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleFileUpload}
                  className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all duration-200"
                >
                  <Paperclip size={20} />
                </motion.button>
                
                <div className="flex-1 relative">
                  <input
                    ref={messageInputRef}
                    type="text"
                    value={newMessage}
                    onChange={(e) => handleTyping(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={editingMessage ? 'Edit message...' : 'Type your message...'}
                    disabled={isSending}
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-slate-700 border-0 rounded-full focus:ring-2 focus:ring-blue-500 transition-all duration-200 pr-20"
                  />
                  
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                      className={`p-2 rounded-lg transition-all duration-200 ${
                        isRecording 
                          ? 'text-red-600 bg-red-50 dark:bg-red-900/20' 
                          : 'text-gray-500 hover:text-blue-600'
                      }`}
                    >
                      {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
                    </motion.button>
                  </div>
                </div>
                
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim() || isSending}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-full hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSending ? (
                    <Loader className="animate-spin" size={20} />
                  ) : (
                    <Send size={20} />
                  )}
                </motion.button>
              </div>

              {isRecording && (
                <div className="mt-2 flex items-center justify-center space-x-2 text-red-600">
                  <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">Recording {formatRecordingTime(recordingTime)}</span>
                </div>
              )}
              
              <div className="flex items-center justify-center mt-4">
                <motion.button
                  onClick={handleScheduleSession}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700 transition-all duration-200 flex items-center space-x-2"
                >
                  <Calendar size={16} />
                  <span>Schedule Session</span>
                </motion.button>
              </div>
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileSelect}
              accept="image/*,video/*,.pdf,.doc,.docx,.txt,.zip,.rar"
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-slate-900">
            <div className="text-center">
              <div className="text-gray-400 dark:text-gray-600 mb-4">
                <MessageSquare size={48} className="mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Select a conversation
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Choose a conversation from the sidebar to start chatting.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Session Booking Modal */}
      {showSessionBooking && currentParticipant && (() => {
        const mentorData = currentParticipant.role === 'mentor' 
          ? {
              _id: currentParticipant._id,
              name: currentParticipant.name,
              avatar: currentParticipant.avatar || '',
              title: currentParticipant.mentorProfile?.title || currentParticipant.title || '',
              company: currentParticipant.mentorProfile?.company || currentParticipant.company || '',
              mentorProfile: {
                sessionTypes: currentParticipant.mentorProfile?.sessionTypes || [
                  { name: 'General Mentoring', duration: 60, price: 50 },
                  { name: 'Career Guidance', duration: 90, price: 75 }
                ],
                availability: {
                  timezone: currentParticipant.timezone || 'UTC'
                }
              }
            }
          : user?.role === 'mentor' 
            ? {
                _id: user._id,
                name: user.name,
                avatar: user.avatar || '',
                title: user.mentorProfile?.title || user.title || '',
                company: user.mentorProfile?.company || user.company || '',
                mentorProfile: {
                  sessionTypes: user.mentorProfile?.sessionTypes || [
                    { name: 'General Mentoring', duration: 60, price: 50 },
                    { name: 'Career Guidance', duration: 90, price: 75 }
                  ],
                  availability: {
                    timezone: user.timezone || 'UTC'
                  }
                }
              }
            : null;
            
        return mentorData ? (
          <SessionBookingModal
            isOpen={showSessionBooking}
            onClose={() => setShowSessionBooking(false)}
            mentor={mentorData}
          />
        ) : null;
      })()}
    </div>
  );
};

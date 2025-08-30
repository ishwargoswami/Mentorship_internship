import React, { useState, useRef, useEffect } from 'react';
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
  MessageSquare
} from 'lucide-react';

interface Message {
  id: string;
  content: string;
  timestamp: string;
  isOwn: boolean;
  type: 'text' | 'file' | 'session' | 'image' | 'voice';
  fileInfo?: {
    name: string;
    size: string;
    type: string;
    url: string;
  };
  sessionInfo?: {
    title: string;
    date: string;
    time: string;
  };
  voiceInfo?: {
    duration: number;
    isPlaying: boolean;
  };
}

interface Contact {
  id: string;
  name: string;
  role: string;
  image: string;
  status: 'online' | 'offline' | 'away';
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isTyping?: boolean;
}

interface EnhancedMessagingProps {
  selectedContactId?: string;
  onContactSelect?: (contactId: string) => void;
}

export const EnhancedMessaging: React.FC<EnhancedMessagingProps> = ({
  selectedContactId,
  onContactSelect
}) => {
  const [selectedContact, setSelectedContact] = useState(selectedContactId || '1');
  const [newMessage, setNewMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [playingVoice, setPlayingVoice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const contacts: Contact[] = [
    {
      id: '1',
      name: 'Dr. Michael Torres',
      role: 'Senior Software Engineer',
      image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150',
      status: 'online',
      lastMessage: 'Great question about system design! Let me prepare some resources for our next session.',
      lastMessageTime: '2m ago',
      unreadCount: 0,
      isTyping: false
    },
    {
      id: '2',
      name: 'Sarah Kim',
      role: 'UX Design Director',
      image: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150',
      status: 'online',
      lastMessage: 'Your portfolio is looking much better! Ready for tomorrow\'s session?',
      lastMessageTime: '15m ago',
      unreadCount: 2,
      isTyping: true
    },
    {
      id: '3',
      name: 'Alex Rivera',
      role: 'Data Science Manager',
      image: 'https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=150',
      status: 'away',
      lastMessage: 'I\'ll review your ML project and get back to you with feedback.',
      lastMessageTime: '1h ago',
      unreadCount: 0
    },
    {
      id: '4',
      name: 'Emily Johnson',
      role: 'Marketing VP',
      image: 'https://images.pexels.com/photos/3783725/pexels-photo-3783725.jpeg?auto=compress&cs=tinysrgb&w=150',
      status: 'offline',
      lastMessage: 'The marketing strategy document looks great. Let\'s discuss implementation next week.',
      lastMessageTime: '2h ago',
      unreadCount: 1
    }
  ];

  const messages: { [key: string]: Message[] } = {
    '1': [
      {
        id: '1',
        content: 'Hi! I\'ve been working on the system design problem you gave me. I\'m having trouble with the database sharding part.',
        timestamp: '10:30 AM',
        isOwn: true,
        type: 'text'
      },
      {
        id: '2',
        content: 'Great question! Database sharding is definitely one of the more complex topics. Let me break it down for you step by step.',
        timestamp: '10:32 AM',
        isOwn: false,
        type: 'text'
      },
      {
        id: '3',
        content: '',
        timestamp: '10:33 AM',
        isOwn: false,
        type: 'file',
        fileInfo: {
          name: 'database_sharding_guide.pdf',
          size: '2.4 MB',
          type: 'pdf',
          url: '#'
        }
      },
      {
        id: '4',
        content: 'I\'ve scheduled our next session to dive deeper into this topic. We\'ll cover horizontal partitioning strategies and when to use them.',
        timestamp: '10:35 AM',
        isOwn: false,
        type: 'session',
        sessionInfo: {
          title: 'Database Sharding Deep Dive',
          date: 'Tomorrow',
          time: '2:00 PM'
        }
      },
      {
        id: '5',
        content: '',
        timestamp: '10:36 AM',
        isOwn: true,
        type: 'voice',
        voiceInfo: {
          duration: 45,
          isPlaying: false
        }
      },
      {
        id: '6',
        content: 'Perfect! That\'s exactly what I need. Should I prepare anything specific for the session?',
        timestamp: '10:37 AM',
        isOwn: true,
        type: 'text'
      },
      {
        id: '7',
        content: 'Great question about system design! Let me prepare some resources for our next session.',
        timestamp: '10:40 AM',
        isOwn: false,
        type: 'text'
      }
    ],
    '2': [
      {
        id: '1',
        content: 'Hi Sarah! I\'ve updated my portfolio based on your feedback. The user flow section is much cleaner now.',
        timestamp: '9:15 AM',
        isOwn: true,
        type: 'text'
      },
      {
        id: '2',
        content: '',
        timestamp: '9:18 AM',
        isOwn: true,
        type: 'image',
        fileInfo: {
          name: 'portfolio_screenshot.png',
          size: '1.2 MB',
          type: 'image',
          url: 'https://images.pexels.com/photos/196644/pexels-photo-196644.jpeg?auto=compress&cs=tinysrgb&w=400'
        }
      },
      {
        id: '3',
        content: 'Excellent work! I can see the improvement immediately. The visual hierarchy is much stronger now.',
        timestamp: '9:20 AM',
        isOwn: false,
        type: 'text'
      },
      {
        id: '4',
        content: 'Your portfolio is looking much better! Ready for tomorrow\'s session?',
        timestamp: '9:45 AM',
        isOwn: false,
        type: 'text'
      }
    ]
  };

  const currentContact = contacts.find(c => c.id === selectedContact);
  const currentMessages = messages[selectedContact] || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [currentMessages]);

  const handleContactSelect = (contactId: string) => {
    setSelectedContact(contactId);
    onContactSelect?.(contactId);
  };

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      console.log('Sending message:', newMessage);
      setNewMessage('');
    }
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      console.log('File selected:', file);
      // Handle file upload logic here
    }
  };

  const toggleVoiceRecording = () => {
    setIsRecording(!isRecording);
    // Handle voice recording logic here
  };

  const toggleVoicePlayback = (messageId: string) => {
    setPlayingVoice(playingVoice === messageId ? null : messageId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  const filteredContacts = contacts.filter(contact =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    contact.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderMessage = (message: Message) => {
    switch (message.type) {
      case 'session':
        return (
          <div className="bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/50 dark:to-purple-900/50 border border-blue-200 dark:border-blue-700 rounded-2xl p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Calendar size={16} className="text-blue-600" />
              <span className="font-semibold text-blue-900 dark:text-blue-100">Session Scheduled</span>
            </div>
            <h4 className="font-medium text-gray-900 dark:text-white">{message.sessionInfo?.title}</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
              {message.sessionInfo?.date} at {message.sessionInfo?.time}
            </p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors duration-200"
            >
              Join Session
            </motion.button>
          </div>
        );

      case 'file':
        return (
          <div className="bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-2xl p-4 max-w-xs">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                <FileText className="text-blue-600" size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white truncate">
                  {message.fileInfo?.name}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{message.fileInfo?.size}</p>
              </div>
              <button className="p-1 hover:bg-gray-100 dark:hover:bg-slate-600 rounded">
                <Download size={16} className="text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>
        );

      case 'image':
        return (
          <div className="bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-2xl p-2 max-w-xs">
            <img
              src={message.fileInfo?.url}
              alt={message.fileInfo?.name}
              className="w-full h-48 object-cover rounded-lg"
            />
            <div className="flex items-center justify-between p-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">{message.fileInfo?.name}</span>
              <button className="p-1 hover:bg-gray-100 dark:hover:bg-slate-600 rounded">
                <ExternalLink size={14} className="text-gray-600 dark:text-gray-400" />
              </button>
            </div>
          </div>
        );

      case 'voice':
        return (
          <div className="bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-2xl p-4 max-w-xs">
            <div className="flex items-center space-x-3">
              <button
                onClick={() => toggleVoicePlayback(message.id)}
                className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center hover:bg-blue-200 dark:hover:bg-blue-900/70 transition-colors"
              >
                {playingVoice === message.id ? (
                  <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                ) : (
                  <div className="w-0 h-0 border-l-[6px] border-l-blue-600 border-y-[4px] border-y-transparent ml-0.5"></div>
                )}
              </button>
              <div className="flex-1">
                <div className="flex items-center space-x-1">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-1 bg-blue-600 rounded-full ${
                        playingVoice === message.id && i < 10 ? 'h-4 animate-pulse' : 'h-2'
                      }`}
                    ></div>
                  ))}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {message.voiceInfo?.duration}s
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className={`px-4 py-2 rounded-2xl max-w-xs lg:max-w-md ${
            message.isOwn 
              ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white' 
              : 'bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white'
          }`}>
            <p className="text-sm">{message.content}</p>
          </div>
        );
    }
  };

  return (
    <div className="flex h-full bg-gray-50 dark:bg-slate-900">
      {/* Contacts Sidebar */}
      <div className="w-80 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-slate-700">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Messages</h1>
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

        {/* Contacts List */}
        <div className="flex-1 overflow-y-auto">
          {filteredContacts.map((contact) => (
            <motion.div
              key={contact.id}
              whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}
              onClick={() => handleContactSelect(contact.id)}
              className={`p-4 border-b border-gray-100 dark:border-slate-700 cursor-pointer transition-all duration-200 ${
                selectedContact === contact.id ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700' : ''
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <img
                    src={contact.image}
                    alt={contact.name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getStatusColor(contact.status)} rounded-full border-2 border-white dark:border-slate-800`}></div>
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{contact.name}</h3>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{contact.lastMessageTime}</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 truncate">{contact.role}</p>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-gray-500 dark:text-gray-400 truncate flex-1">
                      {contact.isTyping ? (
                        <span className="text-blue-600 italic">typing...</span>
                      ) : (
                        contact.lastMessage
                      )}
                    </p>
                    {contact.unreadCount > 0 && (
                      <div className="w-5 h-5 bg-blue-600 text-white text-xs rounded-full flex items-center justify-center ml-2">
                        {contact.unreadCount}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-800">
        {currentContact ? (
          <>
            {/* Chat Header */}
            <div className="p-6 border-b border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <img
                      src={currentContact.image}
                      alt={currentContact.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 ${getStatusColor(currentContact.status)} rounded-full border-2 border-white dark:border-slate-800`}></div>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{currentContact.name}</h2>
                    <div className="flex items-center space-x-2">
                      <p className="text-gray-600 dark:text-gray-300">{currentContact.role}</p>
                      <div className="flex items-center space-x-1">
                        <Star size={14} className="text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-500 dark:text-gray-400">4.9</span>
                      </div>
                    </div>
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

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <AnimatePresence>
                {currentMessages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`flex ${message.isOwn ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-xs lg:max-w-md ${message.isOwn ? 'order-2' : 'order-1'}`}>
                      {renderMessage(message)}
                      <p className={`text-xs text-gray-500 dark:text-gray-400 mt-1 ${message.isOwn ? 'text-right' : 'text-left'}`}>
                        {message.timestamp}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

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
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type your message..."
                    className="w-full px-4 py-3 bg-gray-100 dark:bg-slate-700 border-0 rounded-full focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                  />
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                      className="p-2 text-gray-500 hover:text-blue-600 rounded-lg transition-all duration-200"
                    >
                      <Smile size={18} />
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={toggleVoiceRecording}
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
                  disabled={!newMessage.trim()}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-full hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send size={20} />
                </motion.button>
              </div>
              
              <div className="flex items-center justify-center mt-4">
                <motion.button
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
              accept="image/*,.pdf,.doc,.docx,.txt"
            />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-slate-900">
            <div className="text-center">
              <div className="text-gray-400 dark:text-gray-600 mb-4">
                <MessageSquare size={48} className="mx-auto" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Select a conversation</h3>
              <p className="text-gray-600 dark:text-gray-400">Choose a mentor from the sidebar to start chatting.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

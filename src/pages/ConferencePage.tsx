import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mic, 
  MicOff, 
  Video, 
  VideoOff, 
  Monitor, 
  MessageSquare, 
  Phone,
  Settings,
  Users,
  Clock,
  Volume2,
  Maximize
} from 'lucide-react';
import { Navbar } from '../components/ui/navbar';

interface Participant {
  id: string;
  name: string;
  role: string;
  image: string;
  isMuted: boolean;
  isVideoOn: boolean;
  isHost: boolean;
}

export const ConferencePage = () => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessage, setChatMessage] = useState('');

  const sessionInfo = {
    title: 'Career Strategy Discussion',
    startTime: '2:00 PM',
    duration: '60 minutes',
    sessionId: 'mentorme-session-12345'
  };

  const participants: Participant[] = [
    {
      id: '1',
      name: 'Dr. Michael Torres',
      role: 'Senior Software Engineer',
      image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=300',
      isMuted: false,
      isVideoOn: true,
      isHost: true
    },
    {
      id: '2',
      name: 'Sarah Chen',
      role: 'Mentee',
      image: 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=300',
      isMuted: true,
      isVideoOn: true,
      isHost: false
    }
  ];

  const chatMessages = [
    {
      id: '1',
      sender: 'Dr. Michael Torres',
      message: 'Welcome to our session! Let me share some resources with you.',
      timestamp: '2:05 PM'
    },
    {
      id: '2',
      sender: 'Sarah Chen',
      message: 'Thank you! I\'m excited to discuss my career goals.',
      timestamp: '2:06 PM'
    },
    {
      id: '3',
      sender: 'Dr. Michael Torres',
      message: 'Great! Let\'s start by reviewing your current position and where you want to be.',
      timestamp: '2:07 PM'
    }
  ];

  const handleSendMessage = () => {
    if (chatMessage.trim()) {
      // Here you would send the message
      console.log('Sending chat message:', chatMessage);
      setChatMessage('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="flex h-screen">
        {/* Main Video Area */}
        <div className="flex-1 flex flex-col relative">
          {/* Session Header */}
          <div className="absolute top-4 left-4 right-4 z-10">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-black/50 backdrop-blur-md rounded-xl p-4 text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-lg font-semibold">{sessionInfo.title}</h1>
                  <p className="text-sm text-gray-300">
                    Started at {sessionInfo.startTime} • Duration: {sessionInfo.duration}
                  </p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2 text-sm">
                    <Clock size={16} />
                    <span>23:45</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Users size={16} />
                    <span>{participants.length}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Video Grid */}
          <div className="flex-1 p-4 pt-24">
            <div className="h-full grid grid-cols-1 md:grid-cols-2 gap-4">
              {participants.map((participant) => (
                <motion.div
                  key={participant.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative bg-gray-800 rounded-2xl overflow-hidden group"
                >
                  {participant.isVideoOn ? (
                    <img
                      src={participant.image}
                      alt={participant.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-700">
                      <div className="text-center">
                        <div className="w-20 h-20 bg-gray-600 rounded-full flex items-center justify-center mb-4 mx-auto">
                          <span className="text-2xl font-semibold text-white">
                            {participant.name.split(' ').map(n => n[0]).join('')}
                          </span>
                        </div>
                        <p className="text-white font-medium">{participant.name}</p>
                      </div>
                    </div>
                  )}

                  {/* Participant Info */}
                  <div className="absolute bottom-4 left-4 right-4">
                    <div className="bg-black/70 backdrop-blur-sm rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-medium">{participant.name}</h3>
                          <p className="text-gray-300 text-sm">{participant.role}</p>
                          {participant.isHost && (
                            <span className="inline-block bg-blue-600 text-white text-xs px-2 py-1 rounded-full mt-1">
                              Host
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          {participant.isMuted ? (
                            <MicOff className="text-red-500" size={16} />
                          ) : (
                            <Mic className="text-green-500" size={16} />
                          )}
                          {!participant.isVideoOn && (
                            <VideoOff className="text-red-500" size={16} />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Full Screen Button */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 p-2 rounded-lg text-white opacity-0 group-hover:opacity-100 transition-all duration-200"
                  >
                    <Maximize size={16} />
                  </motion.button>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Control Bar */}
          <div className="p-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl shadow-xl p-4"
            >
              <div className="flex items-center justify-center space-x-4">
                {/* Microphone */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-4 rounded-full transition-all duration-200 ${
                    isMuted 
                      ? 'bg-red-500 hover:bg-red-600 text-white' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
                </motion.button>

                {/* Video */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsVideoOn(!isVideoOn)}
                  className={`p-4 rounded-full transition-all duration-200 ${
                    !isVideoOn 
                      ? 'bg-red-500 hover:bg-red-600 text-white' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  {isVideoOn ? <Video size={24} /> : <VideoOff size={24} />}
                </motion.button>

                {/* Screen Share */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsScreenSharing(!isScreenSharing)}
                  className={`p-4 rounded-full transition-all duration-200 ${
                    isScreenSharing 
                      ? 'bg-blue-500 hover:bg-blue-600 text-white' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  <Monitor size={24} />
                </motion.button>

                {/* Chat */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowChat(!showChat)}
                  className={`p-4 rounded-full transition-all duration-200 ${
                    showChat 
                      ? 'bg-blue-500 hover:bg-blue-600 text-white' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                  }`}
                >
                  <MessageSquare size={24} />
                </motion.button>

                {/* Settings */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-4 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-all duration-200"
                >
                  <Settings size={24} />
                </motion.button>

                {/* Leave Call */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-4 rounded-full bg-red-500 hover:bg-red-600 text-white transition-all duration-200 ml-4"
                >
                  <Phone size={24} className="rotate-135" />
                </motion.button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Chat Sidebar */}
        {showChat && (
          <motion.div
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            className="w-80 bg-white border-l border-gray-200 flex flex-col"
          >
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Session Chat</h3>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatMessages.map((message) => (
                <div key={message.id} className="space-y-1">
                  <div className="flex items-center space-x-2 text-xs text-gray-500">
                    <span className="font-medium">{message.sender}</span>
                    <span>{message.timestamp}</span>
                  </div>
                  <p className="text-sm text-gray-900">{message.message}</p>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-3 py-2 bg-gray-100 border-0 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSendMessage}
                  disabled={!chatMessage.trim()}
                  className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <MessageSquare size={16} />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
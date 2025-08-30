import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Monitor,
  MessageSquare,
  Users,
  Settings,
  Maximize,
  Minimize,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

interface VideoCallProps {
  sessionId: string;
}

interface SessionParticipant {
  _id: string;
  name: string;
  avatar: string;
  role: 'mentor' | 'mentee';
}

interface CallSession {
  _id: string;
  title: string;
  mentor: SessionParticipant;
  mentee: SessionParticipant;
  duration: number;
  scheduledAt: string;
  status: string;
}

export const VideoCall: React.FC<VideoCallProps> = ({ sessionId }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [session, setSession] = useState<CallSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    loadSessionData();
    initializeMedia();
    
    return () => {
      cleanup();
    };
  }, [sessionId]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCallActive]);

  const loadSessionData = async () => {
    try {
      setIsLoading(true);
      const response = await api.getSession(sessionId);
      if (response.status === 'success' && response.data) {
        setSession(response.data.session);
      } else {
        setError('Session not found');
      }
    } catch (error) {
      console.error('Error loading session:', error);
      setError('Failed to load session data');
    } finally {
      setIsLoading(false);
    }
  };

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing media devices:', error);
      setError('Unable to access camera or microphone');
    }
  };

  const cleanup = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const startCall = async () => {
    try {
      setIsCallActive(true);
      setCallDuration(0);
      // Update session status to in-progress
      await api.updateSessionStatus(sessionId, 'in-progress');
    } catch (error) {
      console.error('Error starting call:', error);
    }
  };

  const endCall = async () => {
    try {
      setIsCallActive(false);
      // Update session status to completed
      await api.updateSessionStatus(sessionId, 'completed');
      cleanup();
      navigate('/dashboard');
    } catch (error) {
      console.error('Error ending call:', error);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getOtherParticipant = () => {
    if (!session) return null;
    return user?._id === session.mentor._id ? session.mentee : session.mentor;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p>Loading session...</p>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Session Error</h2>
          <p className="mb-4">{error || 'Session not found'}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const otherParticipant = getOtherParticipant();

  return (
    <div className={`min-h-screen bg-gray-900 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
      {/* Header */}
      <div className="bg-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-white text-xl font-semibold">{session.title}</h1>
          {isCallActive && (
            <div className="text-green-400 text-sm">
              {formatDuration(callDuration)}
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-700"
          >
            {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
          </button>
          <button
            onClick={() => setShowChat(!showChat)}
            className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-700"
          >
            <MessageSquare size={20} />
          </button>
        </div>
      </div>

      {/* Main Video Area */}
      <div className="flex h-[calc(100vh-80px)]">
        <div className={`flex-1 relative ${showChat ? 'mr-80' : ''}`}>
          {/* Remote Video */}
          <div className="w-full h-full bg-gray-800 relative">
            <video
              ref={remoteVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
            />
            {/* Placeholder for remote participant */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-white">
                {otherParticipant && (
                  <>
                    <img
                      src={otherParticipant.avatar}
                      alt={otherParticipant.name}
                      className="w-32 h-32 rounded-full mx-auto mb-4"
                    />
                    <h3 className="text-2xl font-semibold">{otherParticipant.name}</h3>
                    <p className="text-gray-400 capitalize">{otherParticipant.role}</p>
                    {!isCallActive && (
                      <p className="text-sm text-gray-500 mt-2">Waiting to join...</p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Local Video (Picture-in-Picture) */}
          <div className="absolute bottom-6 right-6 w-64 h-48 bg-gray-700 rounded-lg overflow-hidden">
            <video
              ref={localVideoRef}
              className="w-full h-full object-cover mirror"
              autoPlay
              playsInline
              muted
            />
            {!isVideoEnabled && (
              <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                <div className="text-center text-white">
                  <img
                    src={user?.avatar}
                    alt={user?.name}
                    className="w-16 h-16 rounded-full mx-auto mb-2"
                  />
                  <p className="text-sm">{user?.name}</p>
                </div>
              </div>
            )}
          </div>

          {/* Control Bar */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
            <div className="bg-gray-800 rounded-full px-6 py-3 flex items-center space-x-4">
              <button
                onClick={toggleAudio}
                className={`p-3 rounded-full ${
                  isAudioEnabled ? 'bg-gray-600 text-white' : 'bg-red-600 text-white'
                }`}
              >
                {isAudioEnabled ? <Mic size={20} /> : <MicOff size={20} />}
              </button>
              
              <button
                onClick={toggleVideo}
                className={`p-3 rounded-full ${
                  isVideoEnabled ? 'bg-gray-600 text-white' : 'bg-red-600 text-white'
                }`}
              >
                {isVideoEnabled ? <Video size={20} /> : <VideoOff size={20} />}
              </button>

              {!isCallActive ? (
                <button
                  onClick={startCall}
                  className="p-3 rounded-full bg-green-600 text-white hover:bg-green-700"
                >
                  <Phone size={20} />
                </button>
              ) : (
                <button
                  onClick={endCall}
                  className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700"
                >
                  <PhoneOff size={20} />
                </button>
              )}

              <button className="p-3 rounded-full bg-gray-600 text-white">
                <Monitor size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Chat Panel */}
        {showChat && (
          <motion.div
            initial={{ x: 320 }}
            animate={{ x: 0 }}
            className="w-80 bg-gray-800 border-l border-gray-700"
          >
            <div className="p-4 border-b border-gray-700">
              <h3 className="text-white font-semibold">Session Chat</h3>
            </div>
            <div className="flex-1 p-4">
              <p className="text-gray-400 text-sm text-center">
                Chat functionality coming soon...
              </p>
            </div>
          </motion.div>
        )}
      </div>

      <style jsx>{`
        .mirror {
          transform: scaleX(-1);
        }
      `}</style>
    </div>
  );
};

export default VideoCall;

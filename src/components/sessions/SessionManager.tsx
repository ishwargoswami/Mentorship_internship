import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Clock,
  Video,
  Phone,
  MapPin,
  User,
  Star,
  MessageSquare,
  FileText,
  Download,
  Upload,
  Edit,
  Trash2,
  CheckCircle,
  AlertCircle,
  Plus,
  Filter,
  Search,
  MoreHorizontal,
  Users,
  DollarSign,
  Award,
  TrendingUp,
  Eye,
  Copy,
  ExternalLink,
  Mic,
  MicOff,
  VideoOff,
  Settings,
  Share,
  Save,
  X
} from 'lucide-react';
import { useLocalData } from '../../contexts/LocalDataContext';

interface SessionParticipant {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'mentor' | 'mentee';
  joinedAt?: Date;
  leftAt?: Date;
}

interface SessionNote {
  id: string;
  content: string;
  timestamp: Date;
  author: string;
  type: 'note' | 'action_item' | 'resource' | 'feedback';
}

interface SessionResource {
  id: string;
  name: string;
  type: 'file' | 'link' | 'document';
  url: string;
  size?: number;
  uploadedBy: string;
  uploadedAt: Date;
}

interface SessionFeedback {
  id: string;
  rating: number;
  comment: string;
  skills: string[];
  improvements: string[];
  submittedBy: string;
  submittedAt: Date;
}

interface Session {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'phone' | 'in-person';
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  startTime: Date;
  endTime: Date;
  actualStartTime?: Date;
  actualEndTime?: Date;
  duration: number; // in minutes
  participants: SessionParticipant[];
  location?: string;
  meetingLink?: string;
  phoneNumber?: string;
  agenda: string[];
  objectives: string[];
  notes: SessionNote[];
  resources: SessionResource[];
  feedback?: SessionFeedback;
  price: number;
  currency: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  recordingUrl?: string;
  tags: string[];
  category: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

interface SessionManagerProps {
  userRole: 'mentor' | 'mentee';
  sessions?: Session[];
  onCreateSession?: (session: Omit<Session, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateSession?: (sessionId: string, updates: Partial<Session>) => void;
  onCancelSession?: (sessionId: string, reason: string) => void;
  onJoinSession?: (sessionId: string) => void;
  onCompleteSession?: (sessionId: string) => void;
}

export const SessionManager: React.FC<SessionManagerProps> = ({
  userRole,
  sessions: propSessions = [],
  onCreateSession,
  onUpdateSession,
  onCancelSession,
  onJoinSession,
  onCompleteSession
}) => {
  const { sessions: localSessions, updateSessionStatus, addSessionFeedback, isLoading } = useLocalData();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'all' | 'calendar'>('upcoming');
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'duration' | 'price' | 'rating'>('date');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'timeline'>('grid');

  // Convert local sessions to component format
  const convertedSessions: Session[] = localSessions.map(localSession => ({
    id: localSession.id,
    title: localSession.title,
    description: localSession.description,
    type: localSession.type as any,
    status: localSession.status as any,
    startTime: new Date(localSession.scheduledAt),
    endTime: new Date(new Date(localSession.scheduledAt).getTime() + localSession.duration * 60000),
    duration: localSession.duration,
    price: localSession.price,
    currency: localSession.currency,
    paymentStatus: localSession.paymentStatus as any,
    mentor: {
      id: localSession.mentorId,
      name: localSession.mentorName,
      avatar: localSession.mentorAvatar,
      title: 'Mentor'
    },
    mentee: {
      id: localSession.menteeId,
      name: localSession.menteeName,
      avatar: localSession.menteeAvatar,
      title: 'Mentee'
    },
    meetingUrl: localSession.meetingUrl,
    notes: localSession.notes,
    feedback: localSession.feedback,
    tags: [],
    resources: [],
    createdAt: new Date(localSession.scheduledAt),
    updatedAt: new Date(localSession.scheduledAt)
  }));

  // Mock sessions data for fallback
  const mockSessions: Session[] = [
    {
      id: '1',
      title: 'React Performance Optimization',
      description: 'Deep dive into React performance optimization techniques and best practices',
      type: 'video',
      status: 'scheduled',
      startTime: new Date(2024, 0, 20, 14, 0),
      endTime: new Date(2024, 0, 20, 15, 0),
      duration: 60,
      participants: [
        {
          id: '1',
          name: 'Dr. Michael Torres',
          email: 'michael@example.com',
          avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150',
          role: 'mentor'
        },
        {
          id: '2',
          name: 'Sarah Wilson',
          email: 'sarah@example.com',
          avatar: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150',
          role: 'mentee'
        }
      ],
      meetingLink: 'https://meet.example.com/session-1',
      agenda: [
        'Review current React app performance',
        'Identify bottlenecks and optimization opportunities',
        'Implement React.memo and useMemo',
        'Set up performance monitoring'
      ],
      objectives: [
        'Improve app loading time by 30%',
        'Understand React profiling tools',
        'Learn advanced optimization patterns'
      ],
      notes: [],
      resources: [],
      price: 75,
      currency: 'USD',
      paymentStatus: 'paid',
      tags: ['react', 'performance', 'optimization'],
      category: 'Technical',
      createdBy: '1',
      createdAt: new Date(2024, 0, 10),
      updatedAt: new Date(2024, 0, 15)
    },
    {
      id: '2',
      title: 'Career Strategy Discussion',
      description: 'Discuss career goals, growth opportunities, and next steps',
      type: 'video',
      status: 'completed',
      startTime: new Date(2024, 0, 15, 10, 0),
      endTime: new Date(2024, 0, 15, 11, 0),
      actualStartTime: new Date(2024, 0, 15, 10, 5),
      actualEndTime: new Date(2024, 0, 15, 11, 10),
      duration: 60,
      participants: [
        {
          id: '3',
          name: 'Sarah Kim',
          email: 'sarah.kim@example.com',
          avatar: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150',
          role: 'mentor',
          joinedAt: new Date(2024, 0, 15, 10, 5),
          leftAt: new Date(2024, 0, 15, 11, 10)
        },
        {
          id: '4',
          name: 'John Smith',
          email: 'john@example.com',
          avatar: 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150',
          role: 'mentee',
          joinedAt: new Date(2024, 0, 15, 10, 2),
          leftAt: new Date(2024, 0, 15, 11, 8)
        }
      ],
      agenda: [
        'Review current role and responsibilities',
        'Discuss career aspirations',
        'Identify skill gaps',
        'Create action plan'
      ],
      objectives: [
        'Define 6-month career goals',
        'Identify learning priorities',
        'Plan networking strategy'
      ],
      notes: [
        {
          id: '1',
          content: 'John wants to transition to a senior role within 6 months',
          timestamp: new Date(2024, 0, 15, 10, 15),
          author: 'Sarah Kim',
          type: 'note'
        },
        {
          id: '2',
          content: 'Focus on system design and leadership skills',
          timestamp: new Date(2024, 0, 15, 10, 30),
          author: 'Sarah Kim',
          type: 'action_item'
        }
      ],
      resources: [
        {
          id: '1',
          name: 'Career Development Plan Template',
          type: 'document',
          url: '/resources/career-plan.pdf',
          uploadedBy: 'Sarah Kim',
          uploadedAt: new Date(2024, 0, 15, 11, 0)
        }
      ],
      feedback: {
        id: '1',
        rating: 5,
        comment: 'Excellent session! Sarah provided great insights and actionable advice.',
        skills: ['Strategic thinking', 'Communication', 'Leadership guidance'],
        improvements: [],
        submittedBy: 'John Smith',
        submittedAt: new Date(2024, 0, 15, 12, 0)
      },
      price: 80,
      currency: 'USD',
      paymentStatus: 'paid',
      recordingUrl: 'https://recordings.example.com/session-2',
      tags: ['career', 'strategy', 'growth'],
      category: 'Career Development',
      createdBy: '3',
      createdAt: new Date(2024, 0, 10),
      updatedAt: new Date(2024, 0, 15)
    },
    {
      id: '3',
      title: 'System Design Interview Prep',
      description: 'Practice system design concepts and mock interview session',
      type: 'video',
      status: 'in-progress',
      startTime: new Date(2024, 0, 18, 16, 0),
      endTime: new Date(2024, 0, 18, 17, 30),
      actualStartTime: new Date(2024, 0, 18, 16, 0),
      duration: 90,
      participants: [
        {
          id: '5',
          name: 'Alex Rivera',
          email: 'alex@example.com',
          avatar: 'https://images.pexels.com/photos/3760263/pexels-photo-3760263.jpeg?auto=compress&cs=tinysrgb&w=150',
          role: 'mentor',
          joinedAt: new Date(2024, 0, 18, 16, 0)
        },
        {
          id: '6',
          name: 'Emily Davis',
          email: 'emily@example.com',
          avatar: 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150',
          role: 'mentee',
          joinedAt: new Date(2024, 0, 18, 16, 2)
        }
      ],
      meetingLink: 'https://meet.example.com/session-3',
      agenda: [
        'Review system design fundamentals',
        'Practice designing a chat application',
        'Discuss scalability considerations',
        'Mock interview feedback'
      ],
      objectives: [
        'Master system design interview format',
        'Practice thinking out loud',
        'Learn to estimate scale and capacity'
      ],
      notes: [
        {
          id: '3',
          content: 'Started with basic architecture overview',
          timestamp: new Date(2024, 0, 18, 16, 15),
          author: 'Alex Rivera',
          type: 'note'
        }
      ],
      resources: [],
      price: 100,
      currency: 'USD',
      paymentStatus: 'paid',
      tags: ['system-design', 'interview', 'architecture'],
      category: 'Technical',
      createdBy: '5',
      createdAt: new Date(2024, 0, 12),
      updatedAt: new Date(2024, 0, 18)
    }
  ];

  const allSessions = [...propSessions, ...convertedSessions, ...mockSessions];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400';
      case 'in-progress':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
      case 'completed':
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400';
      case 'cancelled':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20 dark:text-red-400';
      case 'no-show':
        return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20 dark:text-orange-400';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="w-4 h-4" />;
      case 'phone':
        return <Phone className="w-4 h-4" />;
      case 'in-person':
        return <MapPin className="w-4 h-4" />;
      default:
        return <Calendar className="w-4 h-4" />;
    }
  };

  const filteredSessions = allSessions
    .filter(session => {
      const matchesTab = activeTab === 'all' ||
        (activeTab === 'upcoming' && ['scheduled', 'in-progress'].includes(session.status)) ||
        (activeTab === 'completed' && session.status === 'completed');

      const matchesSearch = session.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        session.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = filterStatus === 'all' || session.status === filterStatus;
      const matchesType = filterType === 'all' || session.type === filterType;

      return matchesTab && matchesSearch && matchesStatus && matchesType;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return a.startTime.getTime() - b.startTime.getTime();
        case 'duration':
          return b.duration - a.duration;
        case 'price':
          return b.price - a.price;
        case 'rating':
          return (b.feedback?.rating || 0) - (a.feedback?.rating || 0);
        default:
          return 0;
      }
    });

  const stats = {
    total: allSessions.length,
    upcoming: allSessions.filter(s => ['scheduled', 'in-progress'].includes(s.status)).length,
    completed: allSessions.filter(s => s.status === 'completed').length,
    totalEarnings: allSessions
      .filter(s => s.status === 'completed' && s.paymentStatus === 'paid')
      .reduce((sum, s) => sum + s.price, 0),
    averageRating: allSessions
      .filter(s => s.feedback)
      .reduce((sum, s) => sum + (s.feedback?.rating || 0), 0) / 
      Math.max(allSessions.filter(s => s.feedback).length, 1)
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const SessionCard = ({ session }: { session: Session }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
            session.type === 'video' ? 'bg-blue-100 dark:bg-blue-900/20 text-blue-600' :
            session.type === 'phone' ? 'bg-green-100 dark:bg-green-900/20 text-green-600' :
            'bg-purple-100 dark:bg-purple-900/20 text-purple-600'
          }`}>
            {getTypeIcon(session.type)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">{session.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">{session.category}</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
            {session.status.replace('-', ' ')}
          </span>
          <button
            onClick={() => {
              setSelectedSession(session);
              setShowSessionModal(true);
            }}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
      
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
        {session.description}
      </p>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-500">
            <Calendar className="w-4 h-4" />
            <span>{formatDate(session.startTime)}</span>
          </div>
          <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-500">
            <Clock className="w-4 h-4" />
            <span>{formatTime(session.startTime)} - {formatTime(session.endTime)}</span>
          </div>
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {session.participants.map((participant) => (
              <img
                key={participant.id}
                src={participant.avatar}
                alt={participant.name}
                className="w-6 h-6 rounded-full object-cover"
                title={participant.name}
              />
            ))}
          </div>
          
          <div className="flex items-center space-x-3">
            {session.feedback && (
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {session.feedback.rating}
                </span>
              </div>
            )}
            
            <span className="text-sm font-medium text-green-600 dark:text-green-400">
              ${session.price}
            </span>
          </div>
        </div>
        
        {session.tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {session.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 text-xs rounded"
              >
                {tag}
              </span>
            ))}
            {session.tags.length > 3 && (
              <span className="px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 text-xs rounded">
                +{session.tags.length - 3}
              </span>
            )}
          </div>
        )}
        
        <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-slate-700">
          <div className="flex space-x-2">
            {session.status === 'scheduled' && (
              <button
                onClick={() => onJoinSession?.(session.id)}
                className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1"
              >
                <Video className="w-3 h-3" />
                <span>Join</span>
              </button>
            )}
            
            {session.status === 'in-progress' && (
              <button
                onClick={() => onJoinSession?.(session.id)}
                className="px-3 py-1 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1"
              >
                <Video className="w-3 h-3" />
                <span>Rejoin</span>
              </button>
            )}
            
            {session.status === 'completed' && session.recordingUrl && (
              <button className="px-3 py-1 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-1">
                <Eye className="w-3 h-3" />
                <span>Recording</span>
              </button>
            )}
          </div>
          
          <div className="flex space-x-1">
            <button
              onClick={() => {
                setSelectedSession(session);
                setShowSessionModal(true);
              }}
              className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
            >
              <Eye className="w-4 h-4" />
            </button>
            
            {session.status === 'scheduled' && (
              <button className="p-1 text-gray-400 hover:text-yellow-600 transition-colors">
                <Edit className="w-4 h-4" />
              </button>
            )}
            
            {['scheduled', 'in-progress'].includes(session.status) && (
              <button
                onClick={() => onCancelSession?.(session.id, 'User requested cancellation')}
                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Header and Stats */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Calendar className="w-8 h-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Session Manager</h1>
              <p className="text-gray-600 dark:text-gray-400">Manage your mentoring sessions</p>
            </div>
          </div>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>New Session</span>
          </button>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Sessions</div>
          </div>
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.upcoming}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Upcoming</div>
          </div>
          <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.completed}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
          </div>
          <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">${stats.totalEarnings}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total Earnings</div>
          </div>
          <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <div className="text-2xl font-bold text-red-600">{stats.averageRating.toFixed(1)}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Avg Rating</div>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Tabs */}
          <div className="flex space-x-1 bg-gray-100 dark:bg-slate-700 p-1 rounded-lg">
            {[
              { id: 'upcoming', label: 'Upcoming', count: stats.upcoming },
              { id: 'completed', label: 'Completed', count: stats.completed },
              { id: 'all', label: 'All', count: stats.total },
              { id: 'calendar', label: 'Calendar', count: 0 }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab.label} {tab.id !== 'calendar' && `(${tab.count})`}
              </button>
            ))}
          </div>
          
          {/* Search and Filters */}
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search sessions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
              />
            </div>
            
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Types</option>
              <option value="video">Video</option>
              <option value="phone">Phone</option>
              <option value="in-person">In-Person</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            >
              <option value="date">Date</option>
              <option value="duration">Duration</option>
              <option value="price">Price</option>
              <option value="rating">Rating</option>
            </select>
          </div>
        </div>
      </div>

      {/* Sessions Grid */}
      {activeTab === 'calendar' ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
          <div className="text-center py-16">
            <Calendar className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Calendar View
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Interactive calendar view will be integrated here
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSessions.map((session) => (
            <SessionCard key={session.id} session={session} />
          ))}
          
          {filteredSessions.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-12">
              <Calendar className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No sessions found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-center mb-4">
                {activeTab === 'upcoming' ? 'Schedule your first session to get started!' : 
                 searchTerm ? 'Try adjusting your search or filters.' : 
                 'No sessions match your current filters.'}
              </p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create Session
              </button>
            </div>
          )}
        </div>
      )}

      {/* Session Detail Modal */}
      <AnimatePresence>
        {showSessionModal && selectedSession && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowSessionModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-4xl w-full max-h-[80vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Session Details
                </h2>
                <button
                  onClick={() => setShowSessionModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Session details content would go here */}
              <div className="text-center py-8">
                <Calendar className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  Detailed session view with notes, resources, and feedback will be implemented here
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Session Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowCreateModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Create New Session
                </h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Session creation form would go here */}
              <div className="text-center py-8">
                <Plus className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  Session creation form will be implemented here
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

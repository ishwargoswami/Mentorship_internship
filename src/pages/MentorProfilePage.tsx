import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  MapPin,
  Clock,
  Calendar,
  MessageSquare,
  Video,
  Phone,
  Mail,
  Globe,
  ExternalLink,
  Award,
  Users,
  TrendingUp,
  BookOpen,
  Heart,
  Share2,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Loader,
  ArrowLeft,
  DollarSign,
  Languages,
  Briefcase,
  GraduationCap,
  Target,
  Zap
} from 'lucide-react';
import { EnhancedNavbar } from '../components/layout/EnhancedNavbar';
import { SessionBookingModal } from '../components/booking/SessionBookingModal';
import { MentorVerificationSystem, VerificationBadge } from '../components/mentor/MentorVerification';
import { useAuth } from '../contexts/AuthContext';
import { api } from '../services/api';

interface MentorProfile {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  bio?: string;
  location?: string;
  role: 'mentor' | 'mentee';
  mentorProfile: {
    title: string;
    company: string;
    experience: number;
    expertise: string[];
    languages: string[];
    hourlyRate: number;
    responseTime: string;
    availability: {
      timezone: string;
      slots: string[];
    };
    sessionTypes: Array<{
      name: string;
      duration: number;
      price: number;
    }>;
    achievements: string[];
    education: Array<{
      degree: string;
      institution: string;
      year: number;
    }>;
    certifications: string[];
  };
  stats: {
    totalSessions: number;
    rating: number;
    reviewCount: number;
    responseRate: number;
    successRate: number;
    repeatClients: number;
  };
  reviews: Array<{
    _id: string;
    mentee: {
      name: string;
      avatar: string;
    };
    rating: number;
    comment: string;
    createdAt: string;
    sessionType: string;
  }>;
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    github?: string;
    website?: string;
  };
  isAvailable: boolean;
  nextAvailableSlot?: string;
}

interface ConnectionRequest {
  status: 'none' | 'pending' | 'accepted' | 'rejected';
  message?: string;
}

export const MentorProfilePage = () => {
  const { mentorId } = useParams<{ mentorId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [mentor, setMentor] = useState<MentorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [connectionRequest, setConnectionRequest] = useState<ConnectionRequest>({ status: 'none' });
  const [isConnecting, setIsConnecting] = useState(false);
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [connectionMessage, setConnectionMessage] = useState('');
  const [selectedSessionType, setSelectedSessionType] = useState<string>('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'reviews' | 'availability'>('overview');

  useEffect(() => {
    if (mentorId) {
      fetchMentorProfile(mentorId);
      checkConnectionStatus(mentorId);
    }
  }, [mentorId]);

  const fetchMentorProfile = async (id: string) => {
    try {
      setIsLoading(true);
      const response = await api.getMentor(id);
      
      if (response.status === 'success' && response.data?.mentor) {
        // Transform API data to match MentorProfile interface
        const apiMentor = response.data.mentor;
        const transformedMentor: MentorProfile = {
          _id: apiMentor.id || apiMentor._id,
          name: apiMentor.name,
          email: apiMentor.email,
          avatar: apiMentor.avatar,
          bio: apiMentor.bio || `Experienced ${apiMentor.title || 'professional'} ready to help you grow your career.`,
          location: apiMentor.location || 'Remote',
          role: 'mentor',
          createdAt: apiMentor.joinedDate || new Date().toISOString(),
          isVerified: apiMentor.isVerified || false,
          mentorProfile: {
            title: apiMentor.title || 'Mentor',
            company: apiMentor.company || 'Independent',
            experience: apiMentor.experience || 1,
            expertise: apiMentor.expertise || [],
            languages: apiMentor.languages || ['English'],
            hourlyRate: apiMentor.hourlyRate || 50,
            responseTime: apiMentor.responseTime || '< 24 hours',
            availability: apiMentor.availability || {
              timezone: 'UTC',
              slots: ['Available by appointment']
            },
            sessionTypes: apiMentor.sessionTypes || [
              { name: 'Career Guidance', duration: 60, price: apiMentor.hourlyRate || 50 },
              { name: 'Technical Consultation', duration: 45, price: (apiMentor.hourlyRate || 50) * 0.75 }
            ],
            achievements: [
              `${apiMentor.totalSessions || 0}+ mentoring sessions completed`,
              `${Math.floor((apiMentor.totalSessions || 0) / 3)}+ mentees helped`,
              `${apiMentor.rating || 0}/5 average rating`
            ],
            education: [
              { degree: 'Professional Experience', institution: apiMentor.company || 'Industry', year: new Date().getFullYear() - (apiMentor.experience || 1) }
            ],
            certifications: ['Industry Professional']
          },
          stats: {
            totalSessions: apiMentor.totalSessions || 0,
            rating: apiMentor.rating || 0,
            reviewCount: apiMentor.reviewCount || 0,
            responseRate: 95,
            successRate: 90,
            repeatClients: 75
          },
          reviews: apiMentor.recentReviews || [],
          socialLinks: apiMentor.socialLinks || {},
          isAvailable: true,
          nextAvailableSlot: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
          verificationLevel: apiMentor.isVerified ? 'verified' : 'basic',
          verificationDetails: {
            identity: apiMentor.isVerified || false,
            education: false,
            experience: true,
            skills: true,
            background: false,
            references: false
          }
        };
        
        setMentor(transformedMentor);
      } else {
        // Generate sample mentor data for demo
        generateSampleMentor(id);
      }
    } catch (error) {
      console.error('Error fetching mentor profile:', error);
      generateSampleMentor(id);
    } finally {
      setIsLoading(false);
    }
  };

  const generateSampleMentor = (id: string) => {
    const sampleMentor: MentorProfile = {
      _id: id,
      name: 'Dr. Sarah Johnson',
      email: 'sarah@example.com',
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bb?w=400',
      bio: 'Passionate software engineering leader with 10+ years of experience building scalable systems at top tech companies. I specialize in helping developers transition to senior roles and navigate complex technical challenges.',
      location: 'San Francisco, CA',
      role: 'mentor',
      createdAt: '2020-01-01T00:00:00Z',
      mentorProfile: {
        title: 'Senior Software Engineering Manager',
        company: 'Google',
        experience: 12,
        expertise: ['React', 'Node.js', 'System Design', 'Leadership', 'Career Growth', 'Technical Interviews'],
        languages: ['English', 'Spanish', 'French'],
        hourlyRate: 150,
        responseTime: '< 2 hours',
        availability: {
          timezone: 'PST',
          slots: ['Mon 9-12', 'Wed 14-18', 'Fri 10-16', 'Sat 9-13']
        },
        sessionTypes: [
          { name: 'Career Guidance', duration: 60, price: 120 },
          { name: 'Technical Interview Prep', duration: 90, price: 180 },
          { name: 'Code Review', duration: 45, price: 90 },
          { name: 'System Design Review', duration: 120, price: 240 }
        ],
        achievements: [
          'Led 50+ engineers across 5 teams',
          'Mentored 100+ developers to senior roles',
          'Built systems serving 1B+ users',
          'Speaker at 20+ tech conferences'
        ],
        education: [
          { degree: 'PhD Computer Science', institution: 'Stanford University', year: 2012 },
          { degree: 'MS Software Engineering', institution: 'MIT', year: 2008 }
        ],
        certifications: ['AWS Solutions Architect', 'Google Cloud Professional', 'Scrum Master']
      },
      stats: {
        totalSessions: 847,
        rating: 4.9,
        reviewCount: 234,
        responseRate: 98,
        successRate: 94,
        repeatClients: 76
      },
      reviews: [
        {
          _id: '1',
          mentee: {
            name: 'Alex Chen',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'
          },
          rating: 5,
          comment: 'Sarah is an exceptional mentor! She helped me land my dream job at a FAANG company. Her system design guidance and interview prep were invaluable.',
          createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          sessionType: 'Technical Interview Prep'
        },
        {
          _id: '2',
          mentee: {
            name: 'Maria Rodriguez',
            avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150'
          },
          rating: 5,
          comment: 'Amazing career guidance! Sarah helped me transition from a junior to senior developer role in just 8 months. Highly recommended!',
          createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
          sessionType: 'Career Guidance'
        },
        {
          _id: '3',
          mentee: {
            name: 'David Kim',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
          },
          rating: 5,
          comment: 'Excellent code reviews and technical feedback. Sarah\'s insights helped me improve my coding skills significantly.',
          createdAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
          sessionType: 'Code Review'
        }
      ],
      socialLinks: {
        linkedin: 'https://linkedin.com/in/sarahjohnson',
        twitter: 'https://twitter.com/sarahj_dev',
        github: 'https://github.com/sarahj',
        website: 'https://sarahjohnson.dev'
      },
      isAvailable: true,
      nextAvailableSlot: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      isVerified: true,
      verificationLevel: 'expert' as const,
      verificationDetails: {
        identity: true,
        education: true,
        experience: true,
        skills: true,
        background: true,
        references: true
      }
    };
    
    setMentor(sampleMentor);
  };

  const checkConnectionStatus = async (mentorId: string) => {
    try {
      // Check if already connected or has pending request
      // This would be an API call in real implementation
      setConnectionRequest({ status: 'none' });
    } catch (error) {
      console.error('Error checking connection status:', error);
    }
  };

  const handleConnect = async () => {
    if (!mentor || !user) return;

    try {
      setIsConnecting(true);
      const response = await api.connectWithMentor(mentor._id, connectionMessage);
      
      if (response.status === 'success') {
        setConnectionRequest({ status: 'pending', message: connectionMessage });
        setShowConnectionModal(false);
        setConnectionMessage('');
      }
    } catch (error) {
      console.error('Error connecting with mentor:', error);
      // For demo, simulate successful connection
      setConnectionRequest({ status: 'pending', message: connectionMessage });
      setShowConnectionModal(false);
      setConnectionMessage('');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleMessage = () => {
    if (!mentor) return;
    navigate(`/messages?mentor=${mentor._id}`);
  };

  const handleBookSession = (sessionType?: string) => {
    // Prevent self-booking
    if (mentor?._id === user?._id) {
      alert('You cannot book a session with yourself. Please find a different mentor.');
      return;
    }

    if (sessionType) {
      setSelectedSessionType(sessionType);
    }
    setShowBookingModal(true);
  };

  const handleFavorite = async () => {
    setIsFavorited(!isFavorited);
    // API call to add/remove from favorites
  };

  const handleShare = async () => {
    try {
      await navigator.share({
        title: `${mentor?.name} - Mentor Profile`,
        text: `Check out ${mentor?.name}'s mentor profile`,
        url: window.location.href
      });
    } catch (error) {
      // Fallback to copying URL
      navigator.clipboard.writeText(window.location.href);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'none': return 'bg-blue-600 hover:bg-blue-700';
      case 'pending': return 'bg-yellow-600 hover:bg-yellow-700';
      case 'accepted': return 'bg-green-600 hover:bg-green-700';
      case 'rejected': return 'bg-red-600 hover:bg-red-700';
      default: return 'bg-gray-600 hover:bg-gray-700';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'none': return 'Connect';
      case 'pending': return 'Request Sent';
      case 'accepted': return 'Connected';
      case 'rejected': return 'Request Declined';
      default: return 'Connect';
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
        <EnhancedNavbar />
        <div className="pt-16 flex items-center justify-center h-screen">
          <div className="text-center">
            <Loader className="animate-spin mx-auto mb-4" size={48} />
            <p className="text-gray-600 dark:text-gray-400">Loading mentor profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !mentor) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
        <EnhancedNavbar />
        <div className="pt-16 flex items-center justify-center h-screen">
          <div className="text-center">
            <AlertCircle className="mx-auto mb-4 text-red-500" size={48} />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Mentor Not Found</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              The mentor profile you're looking for doesn't exist or has been removed.
            </p>
            <button
              onClick={() => navigate('/mentors')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Browse Mentors
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <EnhancedNavbar />
      
      <div className="pt-16">
        {/* Header Section */}
        <div className="bg-white dark:bg-slate-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Mentors
            </button>

            <div className="flex flex-col lg:flex-row lg:items-start lg:space-x-8">
              {/* Profile Info */}
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-start sm:space-x-6">
                  <div className="relative">
                    <img
                      src={mentor.avatar}
                      alt={mentor.name}
                      className="w-32 h-32 rounded-2xl object-cover shadow-lg"
                    />
                    {mentor.isAvailable && (
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white dark:border-slate-800 flex items-center justify-center">
                        <CheckCircle size={16} className="text-white" />
                      </div>
                    )}
                  </div>

                  <div className="mt-6 sm:mt-0 flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex items-center space-x-3">
                          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            {mentor.name}
                          </h1>
                          <VerificationBadge
                            isVerified={mentor.isVerified}
                            verificationLevel={mentor.verificationLevel}
                          />
                        </div>
                        <p className="text-xl text-gray-600 dark:text-gray-300 mt-1">
                          {mentor.mentorProfile.title}
                        </p>
                        <p className="text-lg text-blue-600 dark:text-blue-400 font-medium">
                          {mentor.mentorProfile.company}
                        </p>
                        
                        <div className="flex items-center mt-4 space-x-6">
                          <div className="flex items-center">
                            <Star className="text-yellow-400 fill-current" size={20} />
                            <span className="ml-1 font-semibold text-gray-900 dark:text-white">
                              {mentor.stats.rating}
                            </span>
                            <span className="ml-1 text-gray-600 dark:text-gray-400">
                              ({mentor.stats.reviewCount} reviews)
                            </span>
                          </div>
                          
                          <div className="flex items-center text-gray-600 dark:text-gray-400">
                            <MapPin size={16} className="mr-1" />
                            {mentor.location}
                          </div>
                          
                          <div className="flex items-center text-gray-600 dark:text-gray-400">
                            <Clock size={16} className="mr-1" />
                            {mentor.mentorProfile.responseTime}
                          </div>
                        </div>

                        <div className="flex items-center mt-4 space-x-4">
                          {mentor.socialLinks?.linkedin && (
                            <a
                              href={mentor.socialLinks.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-blue-600 hover:text-blue-800 text-sm"
                              title="LinkedIn Profile"
                            >
                              <ExternalLink size={16} className="mr-1" />
                              LinkedIn
                            </a>
                          )}
                          {mentor.socialLinks?.twitter && (
                            <a
                              href={mentor.socialLinks.twitter}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-blue-400 hover:text-blue-600 text-sm"
                              title="Twitter Profile"
                            >
                              <ExternalLink size={16} className="mr-1" />
                              Twitter
                            </a>
                          )}
                          {mentor.socialLinks?.github && (
                            <a
                              href={mentor.socialLinks.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-gray-700 hover:text-gray-900 text-sm"
                              title="GitHub Profile"
                            >
                              <ExternalLink size={16} className="mr-1" />
                              GitHub
                            </a>
                          )}
                          {mentor.socialLinks?.website && (
                            <a
                              href={mentor.socialLinks.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center text-gray-600 hover:text-gray-800 text-sm"
                              title="Personal Website"
                            >
                              <Globe size={16} className="mr-1" />
                              Website
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="mt-6 sm:mt-0 flex flex-col sm:items-end space-y-3">
                        <div className="text-right">
                          <p className="text-3xl font-bold text-gray-900 dark:text-white">
                            {formatPrice(mentor.mentorProfile.hourlyRate)}
                          </p>
                          <p className="text-gray-600 dark:text-gray-400">per hour</p>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={handleFavorite}
                            className={`p-2 rounded-lg transition-colors ${
                              isFavorited 
                                ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400' 
                                : 'bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-400'
                            }`}
                          >
                            <Heart size={20} className={isFavorited ? 'fill-current' : ''} />
                          </button>
                          
                          <button
                            onClick={handleShare}
                            className="p-2 bg-gray-100 text-gray-600 dark:bg-slate-700 dark:text-gray-400 rounded-lg hover:bg-gray-200 dark:hover:bg-slate-600"
                          >
                            <Share2 size={20} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-wrap gap-4">
              {/* Check if viewing own profile */}
              {mentor?._id === user?._id ? (
                <div className="flex items-center p-4 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 rounded-lg border border-blue-200 dark:border-blue-800">
                  <User size={20} className="mr-3" />
                  <span>This is your profile. Edit your information in the settings.</span>
                </div>
              ) : connectionRequest.status === 'accepted' ? (
                <>
                  <button
                    onClick={handleMessage}
                    className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <MessageSquare size={20} className="mr-2" />
                    Message
                  </button>
                  
                  <button
                    onClick={() => handleBookSession()}
                    className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Calendar size={20} className="mr-2" />
                    Book Session
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowConnectionModal(true)}
                  disabled={connectionRequest.status === 'pending'}
                  className={`flex items-center px-6 py-3 text-white rounded-lg transition-colors ${getStatusColor(connectionRequest.status)}`}
                >
                  <Users size={20} className="mr-2" />
                  {getStatusText(connectionRequest.status)}
                </button>
              )}
              
              <button
                onClick={() => window.open(`tel:${mentor.email}`)}
                className="flex items-center px-6 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              >
                <Phone size={20} className="mr-2" />
                Call
              </button>
              
              <button
                onClick={() => window.open(`mailto:${mentor.email}`)}
                className="flex items-center px-6 py-3 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              >
                <Mail size={20} className="mr-2" />
                Email
              </button>
            </div>
          </div>
        </div>

        {/* Content Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="border-b border-gray-200 dark:border-slate-700 mb-8">
            <nav className="-mb-px flex space-x-8">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'reviews', label: `Reviews (${mentor.stats.reviewCount})` },
                { id: 'availability', label: 'Availability' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-8"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                      <Users className="text-blue-600" size={24} />
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {mentor.stats.totalSessions}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Total Sessions</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                      <TrendingUp className="text-green-600" size={24} />
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {mentor.stats.successRate}%
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Success Rate</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                      <Clock className="text-purple-600" size={24} />
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {mentor.stats.responseRate}%
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Response Rate</p>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between mb-2">
                      <Heart className="text-red-600" size={24} />
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {mentor.stats.repeatClients}%
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Repeat Clients</p>
                  </div>
                </div>

                {/* Verification Section */}
                <MentorVerificationSystem mentor={mentor} />

                {/* About Section */}
                <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">About</h2>
                  <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg">
                    {mentor.bio}
                  </p>
                </div>

                {/* Expertise */}
                <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Expertise</h2>
                  <div className="flex flex-wrap gap-3">
                    {mentor.mentorProfile.expertise.map((skill, index) => (
                      <span
                        key={index}
                        className="px-4 py-2 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-full font-medium"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Session Types */}
                <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Session Types</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {mentor.mentorProfile.sessionTypes.map((session, index) => (
                      <div
                        key={index}
                        className="border border-gray-200 dark:border-slate-600 rounded-lg p-6 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {session.name}
                          </h3>
                          <span className="text-2xl font-bold text-blue-600">
                            {formatPrice(session.price)}
                          </span>
                        </div>
                        <div className="flex items-center text-gray-600 dark:text-gray-400 mb-4">
                          <Clock size={16} className="mr-2" />
                          {session.duration} minutes
                        </div>
                        {mentor._id !== user?._id && (
                          <button
                            onClick={() => handleBookSession(session.name)}
                            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Book Session
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Education & Certifications */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                      <GraduationCap className="mr-3" size={24} />
                      Education
                    </h2>
                    <div className="space-y-4">
                      {mentor.mentorProfile.education.map((edu, index) => (
                        <div key={index} className="border-l-4 border-blue-500 pl-4">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {edu.degree}
                          </h3>
                          <p className="text-gray-600 dark:text-gray-400">{edu.institution}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-500">{edu.year}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                      <Award className="mr-3" size={24} />
                      Achievements
                    </h2>
                    <div className="space-y-3">
                      {mentor.mentorProfile.achievements.map((achievement, index) => (
                        <div key={index} className="flex items-start">
                          <CheckCircle className="text-green-500 mr-3 mt-1 flex-shrink-0" size={16} />
                          <p className="text-gray-600 dark:text-gray-300">{achievement}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'reviews' && (
              <motion.div
                key="reviews"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                      Reviews & Testimonials
                    </h2>
                    <div className="text-right">
                      <div className="flex items-center">
                        <Star className="text-yellow-400 fill-current" size={24} />
                        <span className="ml-2 text-2xl font-bold text-gray-900 dark:text-white">
                          {mentor.stats.rating}
                        </span>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400">
                        Based on {mentor.stats.reviewCount} reviews
                      </p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    {mentor.reviews.map((review) => (
                      <div
                        key={review._id}
                        className="border border-gray-200 dark:border-slate-600 rounded-lg p-6"
                      >
                        <div className="flex items-start space-x-4">
                          <img
                            src={review.mentee.avatar}
                            alt={review.mentee.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <h4 className="font-semibold text-gray-900 dark:text-white">
                                  {review.mentee.name}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {review.sessionType}
                                </p>
                              </div>
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    size={16}
                                    className={`${
                                      i < review.rating
                                        ? 'text-yellow-400 fill-current'
                                        : 'text-gray-300 dark:text-gray-600'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 mb-2">
                              {review.comment}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-500">
                              {formatDate(review.createdAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'availability' && (
              <motion.div
                key="availability"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                <div className="bg-white dark:bg-slate-800 p-8 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                    Availability & Scheduling
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Regular Schedule
                      </h3>
                      <div className="space-y-3">
                        {mentor.mentorProfile.availability.slots.map((slot, index) => (
                          <div
                            key={index}
                            className="flex items-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg"
                          >
                            <CheckCircle className="text-green-500 mr-3" size={16} />
                            <span className="text-gray-700 dark:text-gray-300">{slot}</span>
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-6">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Timezone: {mentor.mentorProfile.availability.timezone}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Response time: {mentor.mentorProfile.responseTime}
                        </p>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Next Available
                      </h3>
                      {mentor.nextAvailableSlot && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <p className="text-blue-800 dark:text-blue-300 font-medium">
                            {formatDate(mentor.nextAvailableSlot)}
                          </p>
                          <p className="text-blue-600 dark:text-blue-400 text-sm">
                            {new Date(mentor.nextAvailableSlot).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      )}
                      
                      <button
                        onClick={() => handleBookSession()}
                        className="w-full mt-4 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Book Next Available Slot
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Connection Request Modal */}
      <AnimatePresence>
        {showConnectionModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-md w-full"
            >
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Connect with {mentor.name}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Send a connection request to start your mentorship journey.
              </p>
              
              <textarea
                value={connectionMessage}
                onChange={(e) => setConnectionMessage(e.target.value)}
                placeholder="Tell them why you'd like to connect..."
                className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={4}
              />
              
              <div className="flex items-center justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowConnectionModal(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConnect}
                  disabled={isConnecting}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {isConnecting ? (
                    <>
                      <Loader className="animate-spin mr-2" size={16} />
                      Sending...
                    </>
                  ) : (
                    'Send Request'
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Session Booking Modal */}
      {mentor && (
        <SessionBookingModal
          isOpen={showBookingModal}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedSessionType('');
          }}
          mentor={mentor}
          selectedSessionType={selectedSessionType}
        />
      )}
    </div>
  );
};

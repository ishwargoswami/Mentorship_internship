import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Star,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Filter,
  Heart,
  MessageSquare,
  Calendar,
  ChevronRight,
  Zap,
  Award,
  TrendingUp,
  BookOpen,
  Target,
  X,
  Check,
  Loader
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalData } from '../../contexts/LocalDataContext';
import { api, User } from '../../services/api';

interface MentorCard {
  _id: string;
  name: string;
  avatar: string;
  title: string;
  company: string;
  expertise: string[];
  rating: number;
  reviewCount: number;
  hourlyRate: number;
  responseTime: string;
  location: string;
  isOnline: boolean;
  matchScore?: number;
  bio: string;
  totalSessions: number;
  languages: string[];
}

interface MentorSelectionProps {
  onMentorSelect?: (mentor: MentorCard) => void;
  showHeader?: boolean;
  maxMentors?: number;
  filterByInterests?: boolean;
}

export const MentorSelection: React.FC<MentorSelectionProps> = ({
  onMentorSelect,
  showHeader = true,
  maxMentors = 6,
  filterByInterests = false
}) => {
  const { sendConnectionRequest } = useLocalData();
  const { user } = useAuth();
  const [mentors, setMentors] = useState<MentorCard[]>([]);
  const [filteredMentors, setFilteredMentors] = useState<MentorCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<{
    expertise: string[];
    priceRange: [number, number];
    rating: number;
    location: string;
  }>({
    expertise: [],
    priceRange: [0, 500],
    rating: 0,
    location: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [connectingMentors, setConnectingMentors] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadMentors();
  }, []);

  useEffect(() => {
    filterMentors();
  }, [mentors, searchQuery, selectedFilters]);

  const loadMentors = async () => {
    try {
      setIsLoading(true);
      
      // Get user interests for matching
      const userInterests = user?.menteeProfile?.interests || [];
      
      const response = await api.getMentors({
        limit: maxMentors * 2, // Get more for better filtering
        ...(filterByInterests && userInterests.length > 0 && {
          expertise: userInterests
        })
      });

      if (response.status === 'success') {
        const mentorsData = response.data?.mentors?.map(transformMentorData) || [];
        
        // Calculate match scores if filtering by interests
        if (filterByInterests && userInterests.length > 0) {
          mentorsData.forEach(mentor => {
            mentor.matchScore = calculateMatchScore(mentor, userInterests);
          });
          mentorsData.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
        }
        
        setMentors(mentorsData.slice(0, maxMentors));
      } else {
        generateSampleMentors();
      }
    } catch (error) {
      console.error('Error loading mentors:', error);
      generateSampleMentors();
    } finally {
      setIsLoading(false);
    }
  };

  const transformMentorData = (mentor: any): MentorCard => ({
    _id: mentor._id || mentor.id,
    name: mentor.name,
    avatar: mentor.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(mentor.name)}&background=3b82f6&color=fff`,
    title: mentor.mentorProfile?.title || mentor.title || 'Mentor',
    company: mentor.mentorProfile?.company || mentor.company || 'Independent',
    expertise: mentor.mentorProfile?.expertise || mentor.expertise || [],
    rating: mentor.stats?.rating || mentor.rating || 4.5,
    reviewCount: mentor.stats?.reviewCount || mentor.reviewCount || 0,
    hourlyRate: mentor.mentorProfile?.hourlyRate || mentor.hourlyRate || 100,
    responseTime: mentor.mentorProfile?.responseTime || mentor.responseTime || '< 24 hours',
    location: mentor.location || 'Remote',
    isOnline: mentor.isOnline || Math.random() > 0.3,
    bio: mentor.bio || `Experienced ${mentor.title || 'professional'} ready to help you grow.`,
    totalSessions: mentor.stats?.totalSessions || mentor.totalSessions || Math.floor(Math.random() * 100) + 10,
    languages: mentor.mentorProfile?.languages || mentor.languages || ['English']
  });

  const calculateMatchScore = (mentor: MentorCard, userInterests: string[]): number => {
    const commonInterests = mentor.expertise.filter(skill => 
      userInterests.some(interest => 
        skill.toLowerCase().includes(interest.toLowerCase()) ||
        interest.toLowerCase().includes(skill.toLowerCase())
      )
    );
    
    const baseScore = (commonInterests.length / Math.max(userInterests.length, 1)) * 100;
    const ratingBonus = (mentor.rating / 5) * 20;
    const experienceBonus = Math.min(mentor.totalSessions / 100, 1) * 10;
    
    return Math.min(baseScore + ratingBonus + experienceBonus, 100);
  };

  const generateSampleMentors = () => {
    const sampleMentors: MentorCard[] = [
      {
        _id: '1',
        name: 'Dr. Sarah Johnson',
        avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b5bb?w=150',
        title: 'Senior Software Engineer',
        company: 'Google',
        expertise: ['React', 'Node.js', 'System Design', 'Leadership'],
        rating: 4.9,
        reviewCount: 234,
        hourlyRate: 150,
        responseTime: '< 2 hours',
        location: 'San Francisco, CA',
        isOnline: true,
        matchScore: 95,
        bio: 'Passionate about helping developers grow their careers and master modern web technologies.',
        totalSessions: 847,
        languages: ['English', 'Spanish']
      },
      {
        _id: '2',
        name: 'Alex Chen',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        title: 'Product Manager',
        company: 'Meta',
        expertise: ['Product Strategy', 'User Research', 'Analytics', 'Leadership'],
        rating: 4.8,
        reviewCount: 189,
        hourlyRate: 120,
        responseTime: '< 4 hours',
        location: 'New York, NY',
        isOnline: false,
        matchScore: 87,
        bio: 'Help product professionals navigate complex challenges and build user-centric products.',
        totalSessions: 623,
        languages: ['English', 'Mandarin']
      },
      {
        _id: '3',
        name: 'Maria Rodriguez',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
        title: 'UX Design Director',
        company: 'Airbnb',
        expertise: ['UX Design', 'Design Systems', 'User Research', 'Team Management'],
        rating: 4.9,
        reviewCount: 156,
        hourlyRate: 140,
        responseTime: '< 3 hours',
        location: 'Remote',
        isOnline: true,
        matchScore: 92,
        bio: 'Experienced design leader helping designers advance their careers and create impactful products.',
        totalSessions: 445,
        languages: ['English', 'Spanish', 'Portuguese']
      },
      {
        _id: '4',
        name: 'David Kim',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        title: 'Data Science Manager',
        company: 'Netflix',
        expertise: ['Machine Learning', 'Python', 'Data Analytics', 'Team Leadership'],
        rating: 4.7,
        reviewCount: 203,
        hourlyRate: 130,
        responseTime: '< 6 hours',
        location: 'Los Angeles, CA',
        isOnline: true,
        matchScore: 78,
        bio: 'Data science expert helping professionals transition into ML and analytics roles.',
        totalSessions: 389,
        languages: ['English', 'Korean']
      }
    ];
    
    setMentors(sampleMentors);
  };

  const filterMentors = () => {
    let filtered = mentors;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(mentor =>
        mentor.name.toLowerCase().includes(query) ||
        mentor.title.toLowerCase().includes(query) ||
        mentor.company.toLowerCase().includes(query) ||
        mentor.expertise.some(skill => skill.toLowerCase().includes(query))
      );
    }

    // Expertise filter
    if (selectedFilters.expertise.length > 0) {
      filtered = filtered.filter(mentor =>
        selectedFilters.expertise.some(filter =>
          mentor.expertise.some(skill =>
            skill.toLowerCase().includes(filter.toLowerCase())
          )
        )
      );
    }

    // Price range filter
    filtered = filtered.filter(mentor =>
      mentor.hourlyRate >= selectedFilters.priceRange[0] &&
      mentor.hourlyRate <= selectedFilters.priceRange[1]
    );

    // Rating filter
    if (selectedFilters.rating > 0) {
      filtered = filtered.filter(mentor => mentor.rating >= selectedFilters.rating);
    }

    // Location filter
    if (selectedFilters.location) {
      filtered = filtered.filter(mentor =>
        mentor.location.toLowerCase().includes(selectedFilters.location.toLowerCase())
      );
    }

    setFilteredMentors(filtered);
  };

  const handleMentorConnect = async (mentorId: string) => {
    setConnectingMentors(prev => new Set([...prev, mentorId]));
    
    try {
      await sendConnectionRequest(
        mentorId, 
        'I would like to connect with you for mentorship.', 
        ['Career Growth', 'Technical Skills']
      );
      alert('Connection request sent successfully!');
    } catch (error) {
      console.error('Error connecting with mentor:', error);
      alert('Failed to send connection request');
    } finally {
      setConnectingMentors(prev => {
        const newSet = new Set(prev);
        newSet.delete(mentorId);
        return newSet;
      });
    }
  };

  const handleFavorite = (mentorId: string) => {
    setFavorites(prev => {
      const newSet = new Set(prev);
      if (newSet.has(mentorId)) {
        newSet.delete(mentorId);
      } else {
        newSet.add(mentorId);
      }
      return newSet;
    });
  };

  const getExpertiseOptions = () => {
    const allExpertise = mentors.flatMap(mentor => mentor.expertise);
    return [...new Set(allExpertise)];
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {filterByInterests ? 'Recommended Mentors' : 'Find Your Mentor'}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {filterByInterests 
                ? 'Mentors matched to your interests and goals'
                : 'Connect with industry experts to accelerate your growth'
              }
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder="Search mentors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-lg border transition-colors ${
                showFilters
                  ? 'bg-blue-100 border-blue-300 text-blue-600 dark:bg-blue-900/20 dark:border-blue-600 dark:text-blue-400'
                  : 'bg-white border-gray-300 text-gray-600 hover:bg-gray-50 dark:bg-slate-800 dark:border-slate-600 dark:text-gray-400 dark:hover:bg-slate-700'
              }`}
            >
              <Filter size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg p-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Expertise Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Expertise
                </label>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {getExpertiseOptions().slice(0, 8).map((skill) => (
                    <label key={skill} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedFilters.expertise.includes(skill)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedFilters(prev => ({
                              ...prev,
                              expertise: [...prev.expertise, skill]
                            }));
                          } else {
                            setSelectedFilters(prev => ({
                              ...prev,
                              expertise: prev.expertise.filter(s => s !== skill)
                            }));
                          }
                        }}
                        className="mr-2 rounded"
                      />
                      <span className="text-sm text-gray-700 dark:text-gray-300">{skill}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Price Range
                </label>
                <div className="space-y-2">
                  <input
                    type="range"
                    min="0"
                    max="500"
                    value={selectedFilters.priceRange[1]}
                    onChange={(e) => setSelectedFilters(prev => ({
                      ...prev,
                      priceRange: [prev.priceRange[0], parseInt(e.target.value)]
                    }))}
                    className="w-full"
                  />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Up to {formatPrice(selectedFilters.priceRange[1])}/hour
                  </p>
                </div>
              </div>

              {/* Rating Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Minimum Rating
                </label>
                <select
                  value={selectedFilters.rating}
                  onChange={(e) => setSelectedFilters(prev => ({
                    ...prev,
                    rating: parseFloat(e.target.value)
                  }))}
                  className="w-full p-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg"
                >
                  <option value={0}>Any Rating</option>
                  <option value={4.5}>4.5+ Stars</option>
                  <option value={4.0}>4.0+ Stars</option>
                  <option value={3.5}>3.5+ Stars</option>
                </select>
              </div>

              {/* Location Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="Any location"
                  value={selectedFilters.location}
                  onChange={(e) => setSelectedFilters(prev => ({
                    ...prev,
                    location: e.target.value
                  }))}
                  className="w-full p-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg"
                />
              </div>
            </div>

            <div className="flex items-center justify-between mt-6">
              <button
                onClick={() => setSelectedFilters({
                  expertise: [],
                  priceRange: [0, 500],
                  rating: 0,
                  location: ''
                })}
                className="text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
              >
                Clear Filters
              </button>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {filteredMentors.length} mentor{filteredMentors.length !== 1 ? 's' : ''} found
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mentors Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-xl p-6 animate-pulse">
              <div className="flex items-start space-x-4">
                <div className="w-16 h-16 bg-gray-300 dark:bg-slate-600 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 dark:bg-slate-600 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 dark:bg-slate-600 rounded w-1/2"></div>
                  <div className="h-3 bg-gray-300 dark:bg-slate-600 rounded w-2/3"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredMentors.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMentors.map((mentor, index) => (
            <motion.div
              key={mentor._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700 hover:shadow-md transition-shadow group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start space-x-4">
                  <div className="relative">
                    <img
                      src={mentor.avatar}
                      alt={mentor.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 ${
                      mentor.isOnline ? 'bg-green-500' : 'bg-gray-400'
                    }`}></div>
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                      {mentor.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                      {mentor.title}
                    </p>
                    <p className="text-blue-600 dark:text-blue-400 text-sm font-medium">
                      {mentor.company}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleFavorite(mentor._id)}
                  className={`p-2 rounded-lg transition-colors ${
                    favorites.has(mentor._id)
                      ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400'
                      : 'bg-gray-100 text-gray-400 hover:bg-gray-200 dark:bg-slate-700 dark:hover:bg-slate-600'
                  }`}
                >
                  <Heart size={16} className={favorites.has(mentor._id) ? 'fill-current' : ''} />
                </button>
              </div>

              {/* Match Score */}
              {filterByInterests && mentor.matchScore && (
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Match Score</span>
                    <span className="font-medium text-green-600 dark:text-green-400">
                      {Math.round(mentor.matchScore)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${mentor.matchScore}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {/* Stats */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <Star className="text-yellow-400 fill-current" size={16} />
                    <span className="ml-1 font-medium text-gray-900 dark:text-white">
                      {mentor.rating}
                    </span>
                    <span className="ml-1 text-gray-500 dark:text-gray-400 text-sm">
                      ({mentor.reviewCount})
                    </span>
                  </div>
                  
                  <div className="flex items-center text-gray-600 dark:text-gray-400">
                    <Users size={16} className="mr-1" />
                    <span className="text-sm">{mentor.totalSessions}</span>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-bold text-gray-900 dark:text-white">
                    {formatPrice(mentor.hourlyRate)}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">per hour</p>
                </div>
              </div>

              {/* Bio */}
              <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                {mentor.bio}
              </p>

              {/* Expertise Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {mentor.expertise.slice(0, 3).map((skill, skillIndex) => (
                  <span
                    key={skillIndex}
                    className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 text-xs rounded-full"
                  >
                    {skill}
                  </span>
                ))}
                {mentor.expertise.length > 3 && (
                  <span className="px-2 py-1 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 text-xs rounded-full">
                    +{mentor.expertise.length - 3} more
                  </span>
                )}
              </div>

              {/* Response Time */}
              <div className="flex items-center text-gray-600 dark:text-gray-400 text-sm mb-4">
                <Clock size={14} className="mr-2" />
                <span>Responds {mentor.responseTime}</span>
                <span className="mx-2">•</span>
                <MapPin size={14} className="mr-1" />
                <span>{mentor.location}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <button
                  onClick={() => handleMentorConnect(mentor._id)}
                  disabled={connectingMentors.has(mentor._id)}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {connectingMentors.has(mentor._id) ? (
                    <Loader className="animate-spin" size={16} />
                  ) : (
                    <>
                      <Users size={16} className="mr-2" />
                      Connect
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => window.open(`/messages?mentor=${mentor._id}`, '_blank')}
                  className="p-2 border border-gray-300 dark:border-slate-600 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                >
                  <MessageSquare size={16} />
                </button>
                
                <button
                  onClick={() => window.open(`/mentors/${mentor._id}`, '_blank')}
                  className="p-2 border border-gray-300 dark:border-slate-600 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-6">
            <Search className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No mentors found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Try adjusting your search criteria or filters to find more mentors.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedFilters({
                expertise: [],
                priceRange: [0, 500],
                rating: 0,
                location: ''
              });
            }}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Clear Filters
          </button>
        </div>
      )}

      {showHeader && filteredMentors.length > 0 && (
        <div className="text-center">
          <button
            onClick={() => window.open('/mentors', '_blank')}
            className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all duration-200"
          >
            View All Mentors
            <ChevronRight size={20} className="ml-2" />
          </button>
        </div>
      )}
    </div>
  );
};

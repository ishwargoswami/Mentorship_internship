import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  Star,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Award,
  BookOpen,
  MessageSquare,
  Video,
  Phone,
  Calendar,
  Heart,
  Share,
  Eye,
  CheckCircle,
  Briefcase,
  GraduationCap,
  Globe,
  Languages,
  Zap,
  TrendingUp,
  MoreHorizontal,
  X,
  Plus,
  Bookmark,
  BookmarkCheck,
  Send,
  Loader2
} from 'lucide-react';
import { api } from '../../services/api';

interface MentorSkill {
  name: string;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  yearsExperience: number;
}

interface MentorAvailability {
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string;
  endTime: string;
  timezone: string;
}

interface MentorReview {
  id: string;
  rating: number;
  comment: string;
  reviewerName: string;
  reviewerAvatar: string;
  date: Date;
  sessionType: string;
  verified: boolean;
}

interface MentorProfile {
  id: string;
  name: string;
  title: string;
  company: string;
  avatar: string;
  coverImage?: string;
  bio: string;
  location: string;
  timezone: string;
  languages: string[];
  yearsExperience: number;
  totalSessions: number;
  totalMentees: number;
  rating: number;
  reviewCount: number;
  responseTime: string; // e.g., "Usually responds in 2 hours"
  skills: MentorSkill[];
  specializations: string[];
  industries: string[];
  sessionTypes: ('video' | 'phone' | 'in-person' | 'chat')[];
  pricing: {
    currency: string;
    sessionRate: number;
    packageRates?: {
      sessions: number;
      price: number;
      discount: number;
    }[];
  };
  availability: MentorAvailability[];
  featured: boolean;
  verified: boolean;
  badges: string[];
  joinedDate: Date;
  lastActive: Date;
  reviews: MentorReview[];
  socialLinks?: {
    linkedin?: string;
    twitter?: string;
    website?: string;
    github?: string;
  };
}

interface MentorDiscoveryProps {
  onSelectMentor?: (mentor: MentorProfile) => void;
  onBookSession?: (mentorId: string) => void;
  onSaveToFavorites?: (mentorId: string) => void;
  onContactMentor?: (mentorId: string) => void;
  savedMentors?: string[];
}

export const MentorDiscovery: React.FC<MentorDiscoveryProps> = ({
  onSelectMentor,
  onBookSession,
  onSaveToFavorites,
  onContactMentor,
  savedMentors = []
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<{
    skills: string[];
    industries: string[];
    priceRange: [number, number];
    rating: number;
    availability: string;
    sessionType: string[];
    location: string;
    experience: string;
  }>({
    skills: [],
    industries: [],
    priceRange: [0, 500],
    rating: 0,
    availability: 'any',
    sessionType: [],
    location: 'any',
    experience: 'any'
  });
  const [sortBy, setSortBy] = useState<'relevance' | 'rating' | 'price' | 'experience' | 'reviews'>('relevance');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<MentorProfile | null>(null);
  const [showMentorModal, setShowMentorModal] = useState(false);

  const [mentors, setMentors] = useState<MentorProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch mentors from API
  useEffect(() => {
    fetchMentors();
  }, [searchTerm, selectedFilters, sortBy]);

  const fetchMentors = async () => {
    try {
      setIsLoading(true);
      
      const response = await api.getMentors({
        search: searchTerm,
        page: 1,
        limit: 12,
        expertise: selectedFilters.skills,
        minRating: selectedFilters.rating,
        maxPrice: selectedFilters.priceRange[1],
        minPrice: selectedFilters.priceRange[0],
        location: selectedFilters.location !== 'any' ? selectedFilters.location : undefined,
        languages: selectedFilters.sessionType.length ? selectedFilters.sessionType : undefined,
        sortBy: sortBy
      });

      if (response.status === 'success') {
        const transformedMentors = response.data?.mentors?.map((mentor: any) => ({
          id: mentor.id,
          name: mentor.name,
          title: mentor.title || 'Mentor',
          company: mentor.company || 'Independent',
          avatar: mentor.avatar,
          bio: mentor.bio || `Experienced ${mentor.title || 'professional'} ready to help you grow your career.`,
          location: mentor.location || 'Remote',
          timezone: mentor.timezone || 'UTC',
          languages: mentor.languages || ['English'],
          yearsExperience: mentor.experience || 0,
          totalSessions: mentor.totalSessions || 0,
          totalMentees: Math.floor(mentor.totalSessions / 3) || 0,
          rating: mentor.rating || 0,
          reviewCount: mentor.reviewCount || 0,
          responseTime: mentor.responseTime || '< 24 hours',
          skills: mentor.expertise?.map((skill: string) => ({
            name: skill,
            level: 'intermediate' as const,
            yearsExperience: Math.floor(Math.random() * 5) + 1
          })) || [],
          specializations: mentor.expertise || [],
          industries: ['Technology'],
          sessionTypes: ['video', 'phone', 'chat'] as const,
          pricing: {
            currency: 'USD',
            sessionRate: mentor.hourlyRate || 50,
            packageRates: [
              { sessions: 5, price: (mentor.hourlyRate || 50) * 5 * 0.9, discount: 10 },
              { sessions: 10, price: (mentor.hourlyRate || 50) * 10 * 0.8, discount: 20 }
            ]
          },
          availability: [
            { dayOfWeek: 1, startTime: '09:00', endTime: '17:00', timezone: mentor.timezone || 'UTC' },
            { dayOfWeek: 3, startTime: '09:00', endTime: '17:00', timezone: mentor.timezone || 'UTC' },
            { dayOfWeek: 5, startTime: '09:00', endTime: '17:00', timezone: mentor.timezone || 'UTC' }
          ],
          featured: mentor.rating >= 4.8,
          verified: mentor.isVerified || false,
          badges: mentor.rating >= 4.8 ? ['Top Rated'] : [],
          joinedDate: new Date(mentor.createdAt || Date.now()),
          lastActive: new Date(),
          reviews: [],
          socialLinks: mentor.socialLinks || {}
        })) || [];
        
        setMentors(transformedMentors);
      } else {
        setMentors([]);
      }
    } catch (error) {
      console.error('Error fetching mentors:', error);
      setMentors([]);
    } finally {
      setIsLoading(false);
    }
  };

  const skillOptions = Array.from(
    new Set(mentors.flatMap(mentor => mentor.skills.map(skill => skill.name)))
  ).sort();

  const industryOptions = Array.from(
    new Set(mentors.flatMap(mentor => mentor.industries))
  ).sort();

  const filteredMentors = mentors.filter(mentor => {
    const matchesSearch = searchTerm === '' || 
      mentor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mentor.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mentor.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mentor.skills.some(skill => skill.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      mentor.specializations.some(spec => spec.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesSkills = selectedFilters.skills.length === 0 ||
      selectedFilters.skills.some(skill => 
        mentor.skills.some(mentorSkill => mentorSkill.name === skill)
      );

    const matchesIndustries = selectedFilters.industries.length === 0 ||
      selectedFilters.industries.some(industry => mentor.industries.includes(industry));

    const matchesPrice = mentor.pricing.sessionRate >= selectedFilters.priceRange[0] &&
      mentor.pricing.sessionRate <= selectedFilters.priceRange[1];

    const matchesRating = mentor.rating >= selectedFilters.rating;

    const matchesSessionType = selectedFilters.sessionType.length === 0 ||
      selectedFilters.sessionType.some(type => mentor.sessionTypes.includes(type as any));

    return matchesSearch && matchesSkills && matchesIndustries && matchesPrice && 
           matchesRating && matchesSessionType;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return b.rating - a.rating;
      case 'price':
        return a.pricing.sessionRate - b.pricing.sessionRate;
      case 'experience':
        return b.yearsExperience - a.yearsExperience;
      case 'reviews':
        return b.reviewCount - a.reviewCount;
      default: // relevance
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return b.rating - a.rating;
    }
  });

  const MentorCard = ({ mentor }: { mentor: MentorProfile }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 hover:shadow-lg transition-all duration-300 overflow-hidden"
    >
      {mentor.coverImage && (
        <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600 relative">
          <img
            src={mentor.coverImage}
            alt="Cover"
            className="w-full h-full object-cover opacity-80"
          />
          {mentor.featured && (
            <div className="absolute top-3 left-3">
              <span className="px-2 py-1 bg-yellow-500 text-white text-xs font-medium rounded-full">
                Featured
              </span>
            </div>
          )}
          <div className="absolute top-3 right-3 flex space-x-2">
            <button
              onClick={() => onSaveToFavorites?.(mentor.id)}
              className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
            >
              {savedMentors.includes(mentor.id) ? (
                <BookmarkCheck className="w-4 h-4 text-white" />
              ) : (
                <Bookmark className="w-4 h-4 text-white" />
              )}
            </button>
            <button className="p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors">
              <Share className="w-4 h-4 text-white" />
            </button>
          </div>
        </div>
      )}
      
      <div className="p-6">
        <div className="flex items-start space-x-4">
          <div className="relative">
            <img
              src={mentor.avatar}
              alt={mentor.name}
              className="w-16 h-16 rounded-full object-cover border-4 border-white dark:border-slate-800"
            />
            {mentor.verified && (
              <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2 mb-1">
              <h3 className="font-semibold text-lg text-gray-900 dark:text-white truncate">
                {mentor.name}
              </h3>
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {mentor.rating}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  ({mentor.reviewCount})
                </span>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              {mentor.title} at {mentor.company}
            </p>
            
            <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-500 mb-3">
              <div className="flex items-center space-x-1">
                <MapPin className="w-3 h-3" />
                <span>{mentor.location}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Clock className="w-3 h-3" />
                <span>{mentor.responseTime.split(' ').slice(-2).join(' ')}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users className="w-3 h-3" />
                <span>{mentor.totalMentees} mentees</span>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
              {mentor.bio}
            </p>
            
            <div className="flex flex-wrap gap-1 mb-4">
              {mentor.skills.slice(0, 4).map((skill) => (
                <span
                  key={skill.name}
                  className={`px-2 py-1 text-xs rounded-full ${
                    skill.level === 'expert' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400' :
                    skill.level === 'advanced' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400' :
                    skill.level === 'intermediate' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                    'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                  }`}
                >
                  {skill.name}
                </span>
              ))}
              {mentor.skills.length > 4 && (
                <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400">
                  +{mentor.skills.length - 4}
                </span>
              )}
            </div>
            
            <div className="flex flex-wrap gap-1 mb-4">
              {mentor.badges.map((badge) => (
                <span
                  key={badge}
                  className="px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400 text-xs rounded-full font-medium"
                >
                  {badge}
                </span>
              ))}
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold text-gray-900 dark:text-white">
                  ${mentor.pricing.sessionRate}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  /session
                </span>
                {mentor.pricing.packageRates && mentor.pricing.packageRates.length > 0 && (
                  <span className="text-xs text-green-600 dark:text-green-400 font-medium">
                    Save up to {Math.max(...mentor.pricing.packageRates.map(p => p.discount))}%
                  </span>
                )}
              </div>
              
              <div className="flex space-x-2">
                <button
                  onClick={() => onContactMentor?.(mentor.id)}
                  className="px-3 py-2 border border-gray-300 dark:border-slate-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center space-x-1"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Message</span>
                </button>
                <button
                  onClick={() => onBookSession?.(mentor.id)}
                  className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-1"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="px-6 pb-4">
        <button
          onClick={() => {
            setSelectedMentor(mentor);
            setShowMentorModal(true);
          }}
          className="w-full text-center text-blue-600 hover:text-blue-800 text-sm font-medium py-2 border-t border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
        >
          View Full Profile
        </button>
      </div>
    </motion.div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Discover Mentors
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Find expert mentors to guide your career journey
            </p>
          </div>
          
          <div className="flex items-center space-x-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
            >
              <option value="relevance">Most Relevant</option>
              <option value="rating">Highest Rated</option>
              <option value="price">Lowest Price</option>
              <option value="experience">Most Experience</option>
              <option value="reviews">Most Reviews</option>
            </select>
            
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center space-x-2"
            >
              <Filter className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name, skills, company, or expertise..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Filters Panel */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden"
          >
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Filter Mentors
                </h3>
                <button
                  onClick={() => {
                    setSelectedFilters({
                      skills: [],
                      industries: [],
                      priceRange: [0, 500],
                      rating: 0,
                      availability: 'any',
                      sessionType: [],
                      location: 'any',
                      experience: 'any'
                    });
                  }}
                  className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >
                  Clear All
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Skills Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Skills
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {skillOptions.slice(0, 10).map((skill) => (
                      <label key={skill} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedFilters.skills.includes(skill)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedFilters(prev => ({
                                ...prev,
                                skills: [...prev.skills, skill]
                              }));
                            } else {
                              setSelectedFilters(prev => ({
                                ...prev,
                                skills: prev.skills.filter(s => s !== skill)
                              }));
                            }
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{skill}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                {/* Industries Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Industries
                  </label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {industryOptions.map((industry) => (
                      <label key={industry} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedFilters.industries.includes(industry)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedFilters(prev => ({
                                ...prev,
                                industries: [...prev.industries, industry]
                              }));
                            } else {
                              setSelectedFilters(prev => ({
                                ...prev,
                                industries: prev.industries.filter(i => i !== industry)
                              }));
                            }
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
                        />
                        <span className="text-sm text-gray-700 dark:text-gray-300">{industry}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price Range (per session)
                  </label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-500">$0</span>
                      <input
                        type="range"
                        min="0"
                        max="500"
                        value={selectedFilters.priceRange[1]}
                        onChange={(e) => {
                          setSelectedFilters(prev => ({
                            ...prev,
                            priceRange: [0, parseInt(e.target.value)]
                          }));
                        }}
                        className="flex-1"
                      />
                      <span className="text-sm text-gray-500">$500+</span>
                    </div>
                    <div className="text-center text-sm text-gray-600 dark:text-gray-400">
                      Up to ${selectedFilters.priceRange[1]}
                    </div>
                  </div>
                </div>
                
                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Minimum Rating
                  </label>
                  <div className="space-y-2">
                    {[4.5, 4.0, 3.5, 3.0].map((rating) => (
                      <label key={rating} className="flex items-center">
                        <input
                          type="radio"
                          name="rating"
                          checked={selectedFilters.rating === rating}
                          onChange={() => setSelectedFilters(prev => ({ ...prev, rating }))}
                          className="border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
                        />
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {rating}+ stars
                          </span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Results */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {filteredMentors.length} mentors found
          </h2>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400'
              }`}
            >
              <div className="w-4 h-4 grid grid-cols-2 gap-0.5">
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
                <div className="bg-current rounded-sm"></div>
              </div>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'list' ? 'bg-blue-600 text-white' : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400'
              }`}
            >
              <div className="w-4 h-4 space-y-1">
                <div className="bg-current h-0.5 rounded"></div>
                <div className="bg-current h-0.5 rounded"></div>
                <div className="bg-current h-0.5 rounded"></div>
                <div className="bg-current h-0.5 rounded"></div>
              </div>
            </button>
          </div>
        </div>
        
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Finding the best mentors for you...</p>
            </div>
          </div>
        ) : (
          <div className={`grid gap-6 ${
            viewMode === 'grid' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
          }`}>
            {filteredMentors.map((mentor) => (
              <MentorCard key={mentor.id} mentor={mentor} />
            ))}
            
            {filteredMentors.length === 0 && (
              <div className="col-span-full text-center py-12">
                <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No mentors found
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Try adjusting your search criteria or filters to find more mentors.
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedFilters({
                      skills: [],
                      industries: [],
                      priceRange: [0, 500],
                      rating: 0,
                      availability: 'any',
                      sessionType: [],
                      location: 'any',
                      experience: 'any'
                    });
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mentor Profile Modal */}
      <AnimatePresence>
        {showMentorModal && selectedMentor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowMentorModal(false)}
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
                  Mentor Profile
                </h2>
                <button
                  onClick={() => setShowMentorModal(false)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              {/* Detailed mentor profile would go here */}
              <div className="text-center py-8">
                <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">
                  Detailed mentor profile view will be implemented here
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

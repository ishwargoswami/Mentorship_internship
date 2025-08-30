import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Loader2 } from 'lucide-react';
import { MentorCardAdvanced } from '../components/mentor-card-advanced';
import { EnhancedAdvancedSearch } from '../components/features/EnhancedAdvancedSearch';
import { BookingModal } from '../components/booking/BookingModal';
import { SendConnectionRequestModal } from '../components/connections/SendConnectionRequestModal';
import { EnhancedNavbar } from '../components/layout/EnhancedNavbar';
import { api } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Filters {
  expertise: string[];
  minRating: number;
  maxPrice: number;
  minPrice: number;
  location: string;
  languages: string[];
  responseTime: string;
  sortBy: string;
}

export const MentorListingPage = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showConnectionModal, setShowConnectionModal] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<any>(null);
  const [mentors, setMentors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<any>({});
  const [filters, setFilters] = useState<Partial<Filters>>({
    expertise: [],
    minRating: 0,
    maxPrice: 1000,
    minPrice: 0,
    location: '',
    languages: [],
    responseTime: '',
    sortBy: 'rating'
  });

  const fetchMentors = async () => {
    try {
      console.log('🔍 Fetching mentors with filters:', { searchQuery, filters });
      console.log('🌐 API Base URL:', `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/mentors`);
      setIsLoading(true);
      
      const response = await api.getMentors({
        search: searchQuery,
        page: 1,
        limit: 12,
        ...filters
      });

      console.log('📡 Full API Response:', JSON.stringify(response, null, 2));
      
      if (response.status === 'success') {
        console.log('✅ Setting mentors:', response.data?.mentors?.length || 0, 'mentors');
        console.log('📋 Mentors data:', response.data?.mentors);
        setMentors(response.data?.mentors || []);
        setPagination(response.data?.pagination || {});
      } else {
        console.error('❌ API returned error status:', response.status, response.message);
      }
    } catch (error) {
      console.error('❌ Error fetching mentors:', error);
      console.error('❌ Error details:', {
        message: error.message,
        stack: error.stack
      });
      setMentors([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    console.log('🚀 MentorListingPage useEffect triggered');
    fetchMentors();
  }, [searchQuery, filters]);

  const handleFilterChange = (newFilters: Partial<Filters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const handleBookMentor = (mentor: any) => {
    setSelectedMentor(mentor);
    setShowBookingModal(true);
  };

  const handleConnectRequest = (mentor: any) => {
    console.log('🤝 Connect request clicked:', mentor);
    console.log('🔍 Mentor ID available:', mentor.id);
    console.log('🔍 Full mentor object:', JSON.stringify(mentor, null, 2));
    setSelectedMentor(mentor);
    setShowConnectionModal(true);
  };

  const handleConnectionSuccess = () => {
    // Refresh mentors list or show success notification
    console.log('Connection request sent successfully');
  };

  // Transform API data to match component expectations
  console.log('🔄 Transforming mentors:', mentors.length, 'mentors');
  const transformedMentors = mentors.map(mentor => ({
    id: mentor.id,
    name: mentor.name,
    title: mentor.title || mentor.mentorProfile?.title || 'Mentor',
    company: mentor.company || mentor.mentorProfile?.company || 'Independent',
    expertise: mentor.expertise || mentor.mentorProfile?.expertise || [],
    rating: mentor.rating || 0,
    reviews: mentor.reviewCount || 0,
    location: mentor.location || 'Remote',
    price: mentor.hourlyRate || mentor.mentorProfile?.hourlyRate || 0,
    image: mentor.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(mentor.name)}&background=3b82f6&color=fff`,
    availableSlots: mentor.availableSlots || Math.floor(Math.random() * 10) + 1,
    description: mentor.bio || `Experienced ${mentor.title || 'professional'} ready to help you grow your career.`,
    languages: mentor.languages || mentor.mentorProfile?.languages || ['English'],
    responseTime: mentor.responseTime || mentor.mentorProfile?.responseTime || '< 24 hours',
    successRate: Math.floor(Math.random() * 20) + 80, // Mock success rate for now
    totalSessions: mentor.totalSessions || 0,
    isVerified: mentor.isVerified || false
  }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-50 dark:from-neutral-950 dark:via-neutral-900 dark:to-neutral-950">
      <EnhancedNavbar showSearch={true} onSearch={setSearchQuery} />
      
      {/* Enhanced Header */}
      <div className="pt-32 pb-12 bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/50 dark:from-blue-950/30 dark:via-purple-950/20 dark:to-pink-950/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-5xl sm:text-6xl font-bold text-neutral-900 dark:text-white mb-6">
              Find Your Perfect
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent"> Mentor</span>
            </h1>
            <p className="text-xl text-neutral-600 dark:text-neutral-400 max-w-3xl mx-auto leading-relaxed">
              Connect with world-class industry experts who can accelerate your career growth and help you achieve your professional goals
            </p>
          </motion.div>
        </div>
      </div>

      {/* Advanced Search and Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <EnhancedAdvancedSearch 
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
          onFilterChange={handleFilterChange}
          initialFilters={filters}
          mentorCount={transformedMentors.length}
        />

        {/* Results Count and Sort */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-neutral-600 dark:text-neutral-400 text-lg">
              <span className="font-semibold text-neutral-900 dark:text-white">{transformedMentors.length}</span> mentor{transformedMentors.length !== 1 ? 's' : ''} found
              {searchQuery && (
                <span className="ml-2 px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm">
                  "{searchQuery}"
                </span>
              )}
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <select 
              value={filters.sortBy || 'rating'}
              onChange={(e) => handleFilterChange({ sortBy: e.target.value })}
              className="px-4 py-2 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="rating">Sort by: Highest Rated</option>
              <option value="price-low">Sort by: Price (Low to High)</option>
              <option value="price-high">Sort by: Price (High to Low)</option>
              <option value="newest">Sort by: Newest First</option>
              <option value="experience">Sort by: Most Experienced</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">Finding the best mentors for you...</p>
            </div>
          </div>
        ) : transformedMentors.length === 0 ? (
          /* No Results State */
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                No mentors found
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {searchQuery 
                  ? `No mentors match your search for "${searchQuery}". Try different keywords or filters.`
                  : 'No mentors are currently available. Please check back later.'
                }
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Clear Search
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Enhanced Mentor Grid */
          <>
            <div className="flex justify-between items-center mb-6">
              <p className="text-gray-600 dark:text-gray-400">
                Found {pagination.totalCount || transformedMentors.length} mentors
                {searchQuery && ` for "${searchQuery}"`}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
          {transformedMentors.map((mentor, index) => (
            <motion.div
              key={mentor.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <MentorCardAdvanced 
                {...mentor} 
                onBook={() => handleBookMentor(mentor)}
                onConnect={user?.role === 'mentee' ? () => handleConnectRequest(mentor) : undefined}
                showConnectButton={user?.role === 'mentee'}
              />
            </motion.div>
          ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-12 flex justify-center">
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        {/* Enhanced Empty State */}
        {transformedMentors.length === 0 && !isLoading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/50 dark:to-purple-900/50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search size={40} className="text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mb-4">No mentors found</h3>
              <p className="text-neutral-600 dark:text-neutral-400 mb-6">
                We couldn't find any mentors matching your criteria. Try adjusting your search or filters.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setSearchQuery('');
                  handleFilterChange({});
                }}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-200"
              >
                Clear All Filters
              </motion.button>
            </div>
          </motion.div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedMentor && (
        <BookingModal
          isOpen={showBookingModal}
          onClose={() => {
            setShowBookingModal(false);
            setSelectedMentor(null);
          }}
          mentor={selectedMentor}
        />
      )}

      {/* Connection Request Modal */}
      {selectedMentor && showConnectionModal && (
        <SendConnectionRequestModal
          isOpen={showConnectionModal}
          mentor={{
            _id: selectedMentor.id,
            name: selectedMentor.name,
            avatar: selectedMentor.image,
            bio: selectedMentor.bio,
            mentorProfile: {
              title: selectedMentor.title,
              company: selectedMentor.company,
              expertise: selectedMentor.expertise,
              hourlyRate: selectedMentor.price,
              responseTime: selectedMentor.responseTime
            }
          }}
          onClose={() => {
            setShowConnectionModal(false);
            setSelectedMentor(null);
          }}
        />
      )}
    </div>
  );
};
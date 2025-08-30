import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, X, Star, MapPin, DollarSign, Clock } from 'lucide-react';

interface SearchFilters {
  priceRange: [number, number];
  rating: number;
  availability: string;
  location: string;
  expertise: string[];
  responseTime: string;
  languages: string[];
}

interface EnhancedAdvancedSearchProps {
  searchQuery: string;
  onSearch: (query: string) => void;
  onFilterChange: (filters: Partial<SearchFilters>) => void;
  mentorCount?: number;
}

export const EnhancedAdvancedSearch: React.FC<EnhancedAdvancedSearchProps> = ({
  searchQuery,
  onSearch,
  onFilterChange,
  mentorCount = 0
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    priceRange: [0, 500],
    rating: 0,
    availability: '',
    location: '',
    expertise: [],
    responseTime: '',
    languages: []
  });

  const expertiseOptions = [
    'React', 'Node.js', 'Python', 'JavaScript', 'TypeScript',
    'System Design', 'Data Science', 'Machine Learning', 'DevOps',
    'UI/UX Design', 'Product Management', 'Marketing', 'Entrepreneurship',
    'Leadership', 'Career Development', 'Interview Prep'
  ];

  const locationOptions = [
    'San Francisco, CA', 'New York, NY', 'Seattle, WA', 'Austin, TX',
    'Boston, MA', 'Los Angeles, CA', 'Chicago, IL', 'Remote'
  ];

  const languageOptions = [
    'English', 'Spanish', 'French', 'German', 'Portuguese', 
    'Mandarin', 'Japanese', 'Korean', 'Hindi', 'Arabic'
  ];

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const toggleExpertise = (skill: string) => {
    const newExpertise = filters.expertise.includes(skill)
      ? filters.expertise.filter(s => s !== skill)
      : [...filters.expertise, skill];
    handleFilterChange('expertise', newExpertise);
  };

  const toggleLanguage = (language: string) => {
    const newLanguages = filters.languages.includes(language)
      ? filters.languages.filter(l => l !== language)
      : [...filters.languages, language];
    handleFilterChange('languages', newLanguages);
  };

  const clearFilters = () => {
    const resetFilters: SearchFilters = {
      priceRange: [0, 500],
      rating: 0,
      availability: '',
      location: '',
      expertise: [],
      responseTime: '',
      languages: []
    };
    setFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.rating > 0) count++;
    if (filters.availability) count++;
    if (filters.location) count++;
    if (filters.expertise.length > 0) count++;
    if (filters.responseTime) count++;
    if (filters.languages.length > 0) count++;
    if (filters.priceRange[0] > 0 || filters.priceRange[1] < 500) count++;
    return count;
  };

  return (
    <div className="space-y-6">
      {/* Main Search Bar */}
      <div className="relative">
        <div className="flex items-center bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-2xl shadow-lg overflow-hidden">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search by name, skills, company, or expertise..."
              className="w-full pl-12 pr-4 py-4 bg-transparent border-0 focus:ring-0 text-gray-900 dark:text-white placeholder-gray-500 text-lg"
            />
          </div>
          
          <motion.button
            onClick={() => setShowFilters(!showFilters)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center space-x-2 px-6 py-4 border-l border-gray-300 dark:border-slate-600 transition-colors ${
              showFilters || getActiveFilterCount() > 0
                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-700'
            }`}
          >
            <Filter size={20} />
            <span className="font-medium">Filters</span>
            {getActiveFilterCount() > 0 && (
              <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full min-w-[20px] text-center">
                {getActiveFilterCount()}
              </span>
            )}
          </motion.button>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="flex flex-wrap gap-3">
        {['Top Rated', 'Available Today', 'Under $100', 'Remote', 'Quick Response'].map((filter) => (
          <motion.button
            key={filter}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
          >
            {filter}
          </motion.button>
        ))}
      </div>

      {/* Advanced Filters Panel */}
      <motion.div
        initial={false}
        animate={{ height: showFilters ? 'auto' : 0, opacity: showFilters ? 1 : 0 }}
        className="overflow-hidden"
      >
        <div className="bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-2xl p-6 space-y-6">
          {/* Filter Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Advanced Filters</h3>
            <div className="flex items-center space-x-3">
              <button
                onClick={clearFilters}
                className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
              >
                Clear all
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Price Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                <DollarSign size={16} className="inline mr-2" />
                Price Range (per hour)
              </label>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                  <span>₹{filters.priceRange[0] * 80}</span>
                  <span>₹{filters.priceRange[1] * 80}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="40000"
                  step="10"
                  value={filters.priceRange[1]}
                  onChange={(e) => handleFilterChange('priceRange', [filters.priceRange[0], parseInt(e.target.value)])}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="grid grid-cols-4 gap-2 text-xs">
                  {['₹0-4000', '₹4000-8000', '₹8000-16000', '₹16000+'].map((range, index) => (
                    <button
                      key={range}
                      onClick={() => {
                        const ranges = [[0, 4000], [4000, 8000], [8000, 16000], [16000, 40000]];
                        handleFilterChange('priceRange', ranges[index]);
                      }}
                      className="px-2 py-1 bg-gray-100 dark:bg-slate-700 rounded text-gray-600 dark:text-gray-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                <Star size={16} className="inline mr-2" />
                Minimum Rating
              </label>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => handleFilterChange('rating', rating)}
                    className={`p-2 rounded-lg transition-colors ${
                      filters.rating >= rating
                        ? 'text-yellow-400'
                        : 'text-gray-300 hover:text-yellow-300'
                    }`}
                  >
                    <Star size={20} className={filters.rating >= rating ? 'fill-current' : ''} />
                  </button>
                ))}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                {filters.rating > 0 ? `${filters.rating}+ stars` : 'Any rating'}
              </div>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                <MapPin size={16} className="inline mr-2" />
                Location
              </label>
              <select
                value={filters.location}
                onChange={(e) => handleFilterChange('location', e.target.value)}
                className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Any location</option>
                {locationOptions.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>

            {/* Response Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                <Clock size={16} className="inline mr-2" />
                Response Time
              </label>
              <div className="space-y-2">
                {['< 1 hour', '< 2 hours', '< 6 hours', '< 1 day'].map((time) => (
                  <label key={time} className="flex items-center">
                    <input
                      type="radio"
                      name="responseTime"
                      value={time}
                      checked={filters.responseTime === time}
                      onChange={(e) => handleFilterChange('responseTime', e.target.value)}
                      className="mr-2 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{time}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Availability
              </label>
              <div className="space-y-2">
                {['Available Today', 'Available This Week', 'Available This Month'].map((availability) => (
                  <label key={availability} className="flex items-center">
                    <input
                      type="radio"
                      name="availability"
                      value={availability}
                      checked={filters.availability === availability}
                      onChange={(e) => handleFilterChange('availability', e.target.value)}
                      className="mr-2 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">{availability}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Languages */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Languages
              </label>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                {languageOptions.map((language) => (
                  <button
                    key={language}
                    onClick={() => toggleLanguage(language)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                      filters.languages.includes(language)
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300'
                        : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600'
                    }`}
                  >
                    {language}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Expertise */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Expertise & Skills
            </label>
            <div className="flex flex-wrap gap-2">
              {expertiseOptions.map((skill) => (
                <button
                  key={skill}
                  onClick={() => toggleExpertise(skill)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filters.expertise.includes(skill)
                      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-2 border-blue-300 dark:border-blue-600'
                      : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 border-2 border-transparent hover:bg-gray-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>

          {/* Results Summary */}
          <div className="pt-4 border-t border-gray-200 dark:border-slate-600">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {mentorCount} mentor{mentorCount !== 1 ? 's' : ''} match your criteria
              </span>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowFilters(false)}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Apply Filters
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

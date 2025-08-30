import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MapPin, 
  Calendar, 
  Star, 
  MessageSquare, 
  Edit3,
  Award,
  BookOpen,
  Clock,
  Users,
  CheckCircle
} from 'lucide-react';
import { EnhancedNavbar } from '../components/layout/EnhancedNavbar';
import { useLocalData } from '../contexts/LocalDataContext';
import { useAuth } from '../contexts/AuthContext';

export const ProfilePage = () => {
  const { user } = useAuth();
  const { profile: localProfile } = useLocalData();
  const [activeTab, setActiveTab] = useState('about');

  const tabs = [
    { id: 'about', label: 'About' },
    { id: 'services', label: 'Services' },
    { id: 'reviews', label: 'Reviews' },
  ];

  // Use local profile data or fallback to default
  const profile = localProfile ? {
    name: localProfile.name,
    title: localProfile.title,
    company: localProfile.company,
    location: localProfile.location,
    joinedDate: new Date(localProfile.joinedAt).toLocaleDateString('en-IN', { 
      year: 'numeric', 
      month: 'long' 
    }),
    rating: localProfile.stats.rating,
    totalReviews: localProfile.stats.totalReviews,
    totalSessions: localProfile.stats.totalSessions,
    responseTime: '< 2 hours',
    image: localProfile.avatar,
    coverImage: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200',
    expertise: localProfile.expertise,
    about: localProfile.bio,
    achievements: localProfile.role === 'mentor' ? [
      `Led ${Math.floor(localProfile.stats.totalSessions / 10)} successful mentorship programs`,
      `Mentored ${localProfile.stats.totalSessions}+ sessions`,
      `${Math.floor((Date.now() - new Date(localProfile.joinedAt).getTime()) / (365 * 24 * 60 * 60 * 1000))}+ years of experience`,
      'Expert in modern development practices'
    ] : [
      `Completed ${localProfile.stats.totalSessions} learning sessions`,
      `Active learner for ${Math.floor((Date.now() - new Date(localProfile.joinedAt).getTime()) / (365 * 24 * 60 * 60 * 1000))}+ years`,
      'Passionate about technology',
      'Growing professional network'
    ]
  } : {
    name: 'Priya Sharma',
    title: 'Senior Software Engineer',
    company: 'TCS',
    location: 'Bangalore, Karnataka, India',
    joinedDate: 'January 2024',
    rating: 4.8,
    totalReviews: 38,
    totalSessions: 45,
    responseTime: '< 2 hours',
    image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400',
    coverImage: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200',
    expertise: ['React', 'Node.js', 'System Design', 'Leadership', 'Career Development', 'Technical Interviews'],
    about: 'Experienced software engineer with 8+ years at top tech companies in India. I specialize in mentoring junior developers and helping professionals transition into senior roles. My approach combines technical expertise with practical career advice, focusing on real-world problem-solving and Indian tech industry best practices.',
    achievements: [
      'Led 3 teams of 15+ engineers',
      'Mentored 45+ developers',
      '8+ years in tech industry',
      'Published technical articles'
    ]
  };

  const services = [
    {
      title: 'Career Strategy Session',
      duration: '60 minutes',
      price: 4800,
      description: 'Comprehensive career planning and goal setting for software engineers.',
    },
    {
      title: 'Technical Interview Prep',
      duration: '90 minutes',
      price: 6000,
      description: 'Mock interviews, coding challenges, and system design practice.',
    },
    {
      title: 'Code Review & Feedback',
      duration: '45 minutes',
      price: 3600,
      description: 'Professional code review with detailed feedback and improvement suggestions.',
    },
  ];

  const reviews = [
    {
      name: 'Rahul Kumar',
      role: 'Junior Developer',
      rating: 5,
      date: '2 weeks ago',
      comment: 'Priya provided incredible guidance during my transition to a senior role. Her technical insights and career advice were spot on!',
      image: 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
      name: 'Sneha Patel',
      role: 'Frontend Developer',
      rating: 5,
      date: '1 month ago',
      comment: 'The interview preparation sessions were game-changing. I landed my dream job at a top Indian tech company thanks to Priya\'s mentorship.',
      image: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=150'
    },
    {
      name: 'Arjun Singh',
      role: 'Full Stack Developer',
      rating: 5,
      date: '1 month ago',
      comment: 'Priya\'s approach to system design mentoring is exceptional. She breaks down complex concepts into digestible pieces.',
      image: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150'
    }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'about':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">About Me</h3>
              <p className="text-gray-700 leading-relaxed">{profile.about}</p>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Expertise</h3>
              <div className="flex flex-wrap gap-3">
                {profile.expertise.map((skill, index) => (
                  <span
                    key={index}
                    className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Key Achievements</h3>
              <div className="space-y-3">
                {profile.achievements.map((achievement, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="text-green-500 flex-shrink-0" size={20} />
                    <span className="text-gray-700">{achievement}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        );

      case 'services':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {services.map((service, index) => (
              <div key={index} className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-md transition-all duration-200">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-lg font-semibold text-gray-900">{service.title}</h4>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">₹{service.price.toLocaleString('en-IN')}</div>
                    <div className="text-sm text-gray-500">{service.duration}</div>
                  </div>
                </div>
                <p className="text-gray-600 mb-4">{service.description}</p>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:shadow-lg transition-all duration-200"
                >
                  Book Session
                </motion.button>
              </div>
            ))}
          </motion.div>
        );

      case 'reviews':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="flex items-center space-x-6 mb-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900">{profile.rating}</div>
                <div className="flex items-center justify-center space-x-1 mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={i < Math.floor(profile.rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                    />
                  ))}
                </div>
                <div className="text-sm text-gray-600">{profile.totalReviews} reviews</div>
              </div>
            </div>

            <div className="space-y-6">
              {reviews.map((review, index) => (
                <div key={index} className="bg-white p-6 rounded-xl border border-gray-200">
                  <div className="flex items-start space-x-4">
                    <img
                      src={review.image}
                      alt={review.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{review.name}</h4>
                          <p className="text-sm text-gray-600">{review.role}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center space-x-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                size={14}
                                className={i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}
                              />
                            ))}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">{review.date}</div>
                        </div>
                      </div>
                      <p className="text-gray-700 leading-relaxed">{review.comment}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <EnhancedNavbar />
      
      {/* Cover Image */}
      <div className="relative h-64 bg-gradient-to-r from-blue-600 to-purple-600">
        <img
          src={profile.coverImage}
          alt="Cover"
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
      </div>

      {/* Profile Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-32 pb-8">
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="p-8">
              <div className="flex flex-col lg:flex-row lg:items-start lg:space-x-8">
                {/* Profile Image */}
                <div className="relative">
                  <img
                    src={profile.image}
                    alt={profile.name}
                    className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="absolute -bottom-2 -right-2 bg-blue-600 text-white p-2 rounded-full shadow-lg"
                  >
                    <Edit3 size={16} />
                  </motion.button>
                </div>

                {/* Profile Info */}
                <div className="flex-1 mt-6 lg:mt-0">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <h1 className="text-3xl font-bold text-gray-900">{profile.name}</h1>
                      <p className="text-xl text-blue-600 font-medium">{profile.title}</p>
                      <p className="text-gray-600">{profile.company}</p>
                      
                      <div className="flex items-center space-x-6 mt-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <MapPin size={16} />
                          <span>{profile.location}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar size={16} />
                          <span>Joined {profile.joinedDate}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock size={16} />
                          <span>Responds {profile.responseTime}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex space-x-3 mt-6 lg:mt-0">
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-gray-100 hover:bg-gray-200 p-3 rounded-lg transition-colors duration-200"
                      >
                        <MessageSquare size={20} className="text-gray-600" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg hover:shadow-lg transition-all duration-200"
                      >
                        Book Session
                      </motion.button>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-6 mt-8 pt-8 border-t border-gray-200">
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-2">
                        <Star className="text-yellow-400 mr-2" size={20} />
                        <span className="text-2xl font-bold text-gray-900">{profile.rating}</span>
                      </div>
                      <p className="text-gray-600 text-sm">Rating</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-2">
                        <Users className="text-blue-600 mr-2" size={20} />
                        <span className="text-2xl font-bold text-gray-900">{profile.totalSessions}</span>
                      </div>
                      <p className="text-gray-600 text-sm">Sessions</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center mb-2">
                        <Award className="text-purple-600 mr-2" size={20} />
                        <span className="text-2xl font-bold text-gray-900">{profile.totalReviews}</span>
                      </div>
                      <p className="text-gray-600 text-sm">Reviews</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs and Content */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};
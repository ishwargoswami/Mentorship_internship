import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Eye, 
  EyeOff, 
  User, 
  Mail, 
  Lock, 
  MapPin, 
  FileText,
  Star,
  DollarSign,
  Users,
  Target,
  BookOpen,
  Briefcase,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { EmailVerificationModal } from './EmailVerificationModal';
import { ForgotPasswordModal } from './ForgotPasswordModal';

interface RoleBasedAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'login' | 'signup';
}

export const RoleBasedAuthModal: React.FC<RoleBasedAuthModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'login'
}) => {
  const { login, register, isLoading } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup' | 'role-selection'>(
    initialMode === 'signup' ? 'role-selection' : initialMode
  );
  const [selectedRole, setSelectedRole] = useState<'mentor' | 'mentee' | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  
  // New state for verification flow
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [pendingVerification, setPendingVerification] = useState<{
    userId: string;
    email: string;
  } | null>(null);

  // Reset form when modal opens/closes
  React.useEffect(() => {
    if (isOpen) {
      setError('');
      setSelectedRole(null);
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        location: '',
        bio: '',
        title: '',
        company: '',
        hourlyRate: '',
        expertise: [],
        currentLevel: 'Beginner',
        goals: [],
        interests: []
      });
      setMode(initialMode === 'signup' ? 'role-selection' : initialMode);
    }
  }, [isOpen, initialMode]);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    location: '',
    bio: '',
    // Mentor specific
    title: '',
    company: '',
    hourlyRate: '',
    expertise: [] as string[],
    // Mentee specific
    currentLevel: 'Beginner' as 'Beginner' | 'Intermediate' | 'Advanced',
    goals: [] as string[],
    interests: [] as string[]
  });

  const expertiseOptions = [
    'JavaScript', 'Python', 'React', 'Node.js', 'Machine Learning',
    'Data Science', 'UI/UX Design', 'Product Management', 'Marketing',
    'Career Development', 'Leadership', 'Entrepreneurship'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        onClose();
      } else if (result.requiresVerification && result.userId) {
        setPendingVerification({
          userId: result.userId,
          email: formData.email
        });
        setShowVerificationModal(true);
      } else {
        setError('Invalid email or password');
      }
    } else if (mode === 'signup' && selectedRole) {
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }

      const userData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: selectedRole,
        location: formData.location,
        bio: formData.bio
      };

      // Add role-specific data
      if (selectedRole === 'mentor') {
        userData.mentorProfile = {
          title: formData.title,
          company: formData.company,
          hourlyRate: parseFloat(formData.hourlyRate) || 0,
          expertise: formData.expertise,
          languages: ['English'],
          responseTime: '< 1 day'
        };
      } else {
        userData.menteeProfile = {
          currentLevel: formData.currentLevel,
          goals: formData.goals,
          interests: formData.interests
        };
      }

      const result = await register(userData);
      if (result.success) {
        if (result.requiresVerification && result.userId && result.email) {
          setPendingVerification({
            userId: result.userId,
            email: result.email
          });
          setShowVerificationModal(true);
        } else {
          onClose();
          // Redirect to appropriate dashboard
          window.location.href = selectedRole === 'mentor' ? '/mentor-dashboard' : '/mentee-dashboard';
        }
      } else {
        setError('Registration failed. Please try again.');
      }
    }
  };

  const handleExpertiseToggle = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      expertise: prev.expertise.includes(skill)
        ? prev.expertise.filter(s => s !== skill)
        : [...prev.expertise, skill]
    }));
  };

  const handleGoalAdd = (goal: string) => {
    if (goal.trim() && !formData.goals.includes(goal.trim())) {
      setFormData(prev => ({
        ...prev,
        goals: [...prev.goals, goal.trim()]
      }));
    }
  };

  const renderRoleSelection = () => (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Choose Your Role
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Select how you'd like to use the platform
        </p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
          <p className="text-red-600 dark:text-red-400 text-sm text-center">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Mentor Option */}
        <motion.button
          onClick={() => {
            setSelectedRole('mentor');
            setError('');
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`p-6 rounded-xl border-2 transition-all duration-200 text-left ${
            selectedRole === 'mentor'
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-lg'
              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
          }`}
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
              <Users className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Become a Mentor
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Share your expertise
              </p>
            </div>
          </div>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li className="flex items-center space-x-2">
              <Star size={16} className="text-yellow-500" />
              <span>Build your reputation</span>
            </li>
            <li className="flex items-center space-x-2">
              <DollarSign size={16} className="text-green-500" />
              <span>Earn from your knowledge</span>
            </li>
            <li className="flex items-center space-x-2">
              <Target size={16} className="text-blue-500" />
              <span>Help others grow</span>
            </li>
          </ul>
        </motion.button>

        {/* Mentee Option */}
        <motion.button
          onClick={() => {
            setSelectedRole('mentee');
            setError('');
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`p-6 rounded-xl border-2 transition-all duration-200 text-left ${
            selectedRole === 'mentee'
              ? 'border-green-500 bg-green-50 dark:bg-green-900/20 shadow-lg'
              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
          }`}
        >
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
              <BookOpen className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Find a Mentor
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Accelerate your growth
              </p>
            </div>
          </div>
          <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li className="flex items-center space-x-2">
              <Target size={16} className="text-blue-500" />
              <span>Achieve your goals faster</span>
            </li>
            <li className="flex items-center space-x-2">
              <Users size={16} className="text-purple-500" />
              <span>Learn from experts</span>
            </li>
            <li className="flex items-center space-x-2">
              <Star size={16} className="text-yellow-500" />
              <span>Get personalized guidance</span>
            </li>
          </ul>
        </motion.button>
      </div>

      <div className="flex justify-between">
        <button
          onClick={() => setMode('login')}
          className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
        >
          Already have an account? Sign in
        </button>
        <button
          onClick={() => {
            if (selectedRole) {
              setMode('signup');
            } else {
              setError('Please select your role to continue');
            }
          }}
          className={`px-6 py-2 rounded-lg font-medium transition-all duration-200 ${
            selectedRole 
              ? 'bg-blue-600 text-white hover:bg-blue-700' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
        >
          Continue as {selectedRole ? (selectedRole === 'mentor' ? 'Mentor' : 'Mentee') : 'User'}
        </button>
      </div>
    </div>
  );

  const renderForm = () => (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {mode === 'login' ? 'Welcome Back' : `Sign up as ${selectedRole === 'mentor' ? 'Mentor' : 'Mentee'}`}
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          {mode === 'login' 
            ? 'Enter your credentials to continue' 
            : 'Create your account to get started'
          }
        </p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
          <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Basic Fields */}
      {mode === 'signup' && (
        <div className="relative">
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Full Name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            required
          />
        </div>
      )}

      <div className="relative">
        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="email"
          placeholder="Email Address"
          value={formData.email}
          onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          required
        />
      </div>

      <div className="relative">
        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        <input
          type={showPassword ? 'text' : 'password'}
          placeholder="Password"
          value={formData.password}
          onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
          className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          required
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      {mode === 'signup' && (
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
            required
          />
        </div>
      )}

      {/* Profile Fields */}
      {mode === 'signup' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Location"
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            
            {selectedRole === 'mentor' && (
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="number"
                  placeholder="Hourly Rate (₹)"
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData(prev => ({ ...prev, hourlyRate: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
            )}
          </div>

          {selectedRole === 'mentor' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Briefcase className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Job Title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
              <div className="relative">
                <Users className="absolute left-3 top-3 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Company"
                  value={formData.company}
                  onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                />
              </div>
            </div>
          )}

          <div className="relative">
            <FileText className="absolute left-3 top-3 text-gray-400" size={20} />
            <textarea
              placeholder="Tell us about yourself..."
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              rows={3}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
            />
          </div>

          {/* Role-specific fields */}
          {selectedRole === 'mentor' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Expertise (select up to 5)
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {expertiseOptions.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => handleExpertiseToggle(skill)}
                    className={`px-3 py-2 text-sm rounded-lg border transition-all duration-200 ${
                      formData.expertise.includes(skill)
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-blue-300'
                    }`}
                    disabled={!formData.expertise.includes(skill) && formData.expertise.length >= 5}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedRole === 'mentee' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Current Level
              </label>
              <select
                value={formData.currentLevel}
                onChange={(e) => setFormData(prev => ({ ...prev, currentLevel: e.target.value as any }))}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          )}
        </>
      )}

      <div className="flex space-x-3">
        <button
          type="button"
          onClick={() => {
            if (mode === 'signup') {
              setMode('role-selection');
              setSelectedRole(null);
            } else {
              setMode('role-selection');
            }
          }}
          className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          {mode === 'login' ? 'Create Account' : 'Back to Role Selection'}
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : `Create ${selectedRole === 'mentor' ? 'Mentor' : 'Mentee'} Account`}
        </button>
      </div>

      {mode === 'login' && (
        <div className="space-y-3">
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowForgotPasswordModal(true)}
              className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              Forgot your password?
            </button>
          </div>
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            Demo credentials: john@example.com / password
          </div>
          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            <span>Don't have an account? </span>
            <button
              type="button"
              onClick={() => setMode('role-selection')}
              className="text-blue-600 dark:text-blue-400 hover:underline"
            >
              Sign up
            </button>
          </div>
        </div>
      )}
    </form>
  );

  if (!isOpen) return null;

  return (
    <>
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          <div className="sticky top-0 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between rounded-t-2xl">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">M</span>
              </div>
              <span className="text-lg font-bold text-gray-900 dark:text-white">MentorMe</span>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors"
            >
              <X size={20} className="text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          <div className="p-6">
            {mode === 'role-selection' ? renderRoleSelection() : renderForm()}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>

    {/* Email Verification Modal */}
    {showVerificationModal && pendingVerification && (
      <EmailVerificationModal
        isOpen={showVerificationModal}
        onClose={() => {
          setShowVerificationModal(false);
          setPendingVerification(null);
        }}
        userId={pendingVerification.userId}
        email={pendingVerification.email}
        onVerificationSuccess={() => {
          setShowVerificationModal(false);
          setPendingVerification(null);
          onClose();
          // Redirect to appropriate dashboard based on selected role or user role
          const dashboardUrl = selectedRole === 'mentor' ? '/mentor-dashboard' : '/mentee-dashboard';
          window.location.href = dashboardUrl;
        }}
      />
    )}

    {/* Forgot Password Modal */}
    <ForgotPasswordModal
      isOpen={showForgotPasswordModal}
      onClose={() => setShowForgotPasswordModal(false)}
      onBackToLogin={() => {
        setShowForgotPasswordModal(false);
        setMode('login');
      }}
    />
  </>
  );
};

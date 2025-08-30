import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  CheckCircle,
  AlertTriangle,
  Upload,
  FileText,
  User,
  Briefcase,
  GraduationCap,
  Award,
  ExternalLink,
  Camera,
  Clock,
  Star
} from 'lucide-react';

interface VerificationBadgeProps {
  isVerified: boolean;
  verificationLevel: 'basic' | 'professional' | 'expert';
  className?: string;
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({ 
  isVerified, 
  verificationLevel, 
  className = '' 
}) => {
  if (!isVerified) {
    return (
      <div className={`flex items-center text-gray-500 ${className}`}>
        <AlertTriangle size={16} className="mr-1" />
        <span className="text-sm">Unverified</span>
      </div>
    );
  }

  const getBadgeColor = () => {
    switch (verificationLevel) {
      case 'expert': return 'text-purple-600 bg-purple-100 dark:bg-purple-900/20 dark:text-purple-400';
      case 'professional': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400';
      default: return 'text-green-600 bg-green-100 dark:bg-green-900/20 dark:text-green-400';
    }
  };

  const getBadgeText = () => {
    switch (verificationLevel) {
      case 'expert': return 'Expert Verified';
      case 'professional': return 'Pro Verified';
      default: return 'Verified';
    }
  };

  return (
    <div className={`flex items-center px-2 py-1 rounded-full ${getBadgeColor()} ${className}`}>
      <Shield size={14} className="mr-1" />
      <span className="text-xs font-medium">{getBadgeText()}</span>
    </div>
  );
};

interface MentorVerificationSystemProps {
  mentor: {
    _id: string;
    name: string;
    isVerified: boolean;
    verificationLevel: 'basic' | 'professional' | 'expert';
    verificationDetails?: {
      identity: boolean;
      education: boolean;
      experience: boolean;
      skills: boolean;
      background: boolean;
      references: boolean;
    };
  };
}

export const MentorVerificationSystem: React.FC<MentorVerificationSystemProps> = ({ mentor }) => {
  const [showDetails, setShowDetails] = useState(false);

  const verificationChecks = [
    {
      id: 'identity',
      label: 'Identity Verification',
      description: 'Government ID and photo verification',
      icon: User,
      verified: mentor.verificationDetails?.identity || false
    },
    {
      id: 'education',
      label: 'Education Credentials',
      description: 'Degree certificates and transcripts',
      icon: GraduationCap,
      verified: mentor.verificationDetails?.education || false
    },
    {
      id: 'experience',
      label: 'Work Experience',
      description: 'Employment history and references',
      icon: Briefcase,
      verified: mentor.verificationDetails?.experience || false
    },
    {
      id: 'skills',
      label: 'Skills Assessment',
      description: 'Technical and soft skills evaluation',
      icon: Award,
      verified: mentor.verificationDetails?.skills || false
    },
    {
      id: 'background',
      label: 'Background Check',
      description: 'Criminal and professional background screening',
      icon: Shield,
      verified: mentor.verificationDetails?.background || false
    },
    {
      id: 'references',
      label: 'Professional References',
      description: 'Verified references from colleagues and clients',
      icon: Star,
      verified: mentor.verificationDetails?.references || false
    }
  ];

  const getVerificationScore = () => {
    const verifiedCount = verificationChecks.filter(check => check.verified).length;
    return Math.round((verifiedCount / verificationChecks.length) * 100);
  };

  const getVerificationDescription = () => {
    const score = getVerificationScore();
    if (score >= 90) return 'Highly trusted mentor with comprehensive verification';
    if (score >= 70) return 'Well-verified mentor with strong credentials';
    if (score >= 50) return 'Partially verified mentor with basic checks completed';
    return 'Limited verification - proceed with caution';
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Verification Status
          </h3>
          <VerificationBadge
            isVerified={mentor.isVerified}
            verificationLevel={mentor.verificationLevel}
          />
        </div>
        
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          {showDetails ? 'Hide Details' : 'View Details'}
        </button>
      </div>

      {/* Verification Score */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Verification Score
          </span>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {getVerificationScore()}%
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-green-500 to-blue-500 h-3 rounded-full transition-all duration-300"
            style={{ width: `${getVerificationScore()}%` }}
          ></div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          {getVerificationDescription()}
        </p>
      </div>

      {/* Verification Details */}
      {showDetails && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="space-y-4"
        >
          <h4 className="font-medium text-gray-900 dark:text-white mb-3">
            Verification Checklist
          </h4>
          
          {verificationChecks.map((check) => {
            const IconComponent = check.icon;
            return (
              <div
                key={check.id}
                className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg"
              >
                <div className={`p-2 rounded-lg ${
                  check.verified 
                    ? 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400'
                    : 'bg-gray-100 text-gray-400 dark:bg-slate-600 dark:text-gray-500'
                }`}>
                  <IconComponent size={16} />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h5 className="font-medium text-gray-900 dark:text-white">
                      {check.label}
                    </h5>
                    {check.verified ? (
                      <CheckCircle className="text-green-500" size={16} />
                    ) : (
                      <Clock className="text-gray-400" size={16} />
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {check.description}
                  </p>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-2 ${
                    check.verified
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
                  }`}>
                    {check.verified ? 'Verified' : 'Pending'}
                  </span>
                </div>
              </div>
            );
          })}

          {/* Trust & Safety Information */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <h5 className="font-medium text-blue-900 dark:text-blue-300 mb-2">
              Our Verification Process
            </h5>
            <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
              <li>• Identity verification through government-issued ID</li>
              <li>• Education credentials validated with institutions</li>
              <li>• Work experience verified through LinkedIn and references</li>
              <li>• Skills assessed through practical evaluations</li>
              <li>• Background checks conducted by third-party services</li>
              <li>• Ongoing monitoring and review of mentor performance</li>
            </ul>
          </div>

          {/* Report Concerns */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-slate-600">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Have concerns about this mentor?
            </span>
            <button className="text-red-600 hover:text-red-800 text-sm font-medium">
              Report Profile
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

// Mentor Onboarding Component for collecting information
export const MentorOnboarding: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Personal Information
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    timezone: '',
    
    // Professional Information
    currentTitle: '',
    currentCompany: '',
    yearsOfExperience: '',
    industry: '',
    expertise: [] as string[],
    
    // Education
    education: [
      {
        degree: '',
        institution: '',
        year: '',
        fieldOfStudy: ''
      }
    ],
    
    // Certifications
    certifications: [] as string[],
    
    // Mentoring
    mentoringExperience: '',
    sessionTypes: [] as string[],
    hourlyRate: '',
    availability: [] as string[],
    
    // Verification Documents
    documents: {
      governmentId: null as File | null,
      diploma: null as File | null,
      resume: null as File | null,
      references: [] as string[]
    }
  });

  const steps = [
    { id: 1, title: 'Personal Info', description: 'Basic personal information' },
    { id: 2, title: 'Professional', description: 'Work experience and expertise' },
    { id: 3, title: 'Education', description: 'Educational background' },
    { id: 4, title: 'Mentoring', description: 'Mentoring preferences and rates' },
    { id: 5, title: 'Verification', description: 'Upload verification documents' },
    { id: 6, title: 'Review', description: 'Review and submit application' }
  ];

  // This would be a comprehensive form for mentor onboarding
  // For brevity, showing the structure rather than full implementation
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Become a Verified Mentor
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Complete our comprehensive verification process to build trust with mentees
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
              currentStep >= step.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-600 dark:bg-slate-700 dark:text-gray-400'
            }`}>
              {currentStep > step.id ? (
                <CheckCircle size={20} />
              ) : (
                step.id
              )}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900 dark:text-white">
                {step.title}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {step.description}
              </p>
            </div>
            {index < steps.length - 1 && (
              <div className={`w-16 h-1 mx-4 ${
                currentStep > step.id ? 'bg-blue-600' : 'bg-gray-200 dark:bg-slate-700'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Form content would go here based on currentStep */}
      <div className="bg-white dark:bg-slate-800 rounded-xl p-8 shadow-sm border border-gray-200 dark:border-slate-700">
        <p className="text-center text-gray-600 dark:text-gray-400">
          Mentor onboarding form would be implemented here with step-by-step data collection
          and document upload functionality.
        </p>
      </div>
    </div>
  );
};

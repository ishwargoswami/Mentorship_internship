import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, User } from '../services/api';
import { webSocketService } from '../services/websocket';
import { connectionService } from '../services/connectionService';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; requiresVerification?: boolean; userId?: string }>;
  register: (userData: {
    name: string;
    email: string;
    password: string;
    role: 'mentor' | 'mentee';
    location?: string;
    bio?: string;
    mentorProfile?: any;
    menteeProfile?: any;
  }) => Promise<{ success: boolean; requiresVerification?: boolean; userId?: string; email?: string }>;
  verifyEmail: (userId: string, otp: string) => Promise<boolean>;
  resendVerification: (userId: string) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<boolean>;
  resetPassword: (token: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => Promise<boolean>;
  isLoading: boolean;
  getDashboardUrl: () => string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('auth_token');
        if (token) {
          api.setToken(token);
          const response = await api.getCurrentUser();
          if (response.status === 'success' && response.data?.user) {
            setUser(response.data.user);
            // Initialize WebSocket and connection service
            webSocketService.initialize(response.data.user._id);
            connectionService.initialize(response.data.user._id);
          } else {
            // Invalid token, clear it
            localStorage.removeItem('auth_token');
            api.setToken(null);
          }
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        localStorage.removeItem('auth_token');
        api.setToken(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      
      const response = await api.login({ email, password });
      
      if (response.status === 'success' && response.data) {
        const { user, token } = response.data;
        setUser(user);
        api.setToken(token);
        localStorage.setItem('auth_token', token);
        // Initialize WebSocket and connection service
        webSocketService.initialize(user._id);
        connectionService.initialize(user._id);
        return { success: true };
      }
      
      return { success: false };
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Check if verification is required
      if (error.response?.data?.requiresVerification) {
        return {
          success: false,
          requiresVerification: true,
          userId: error.response.data.userId
        };
      }
      
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: {
    name: string;
    email: string;
    password: string;
    role: 'mentor' | 'mentee';
    location?: string;
    bio?: string;
    mentorProfile?: any;
    menteeProfile?: any;
  }) => {
    try {
      setIsLoading(true);
      
      const response = await api.register(userData);
      
      if (response.status === 'success' && response.data) {
        // Check if verification is required
        if (response.data.requiresVerification) {
          return {
            success: true,
            requiresVerification: true,
            userId: response.data.userId,
            email: response.data.email
          };
        }
        
        // For backward compatibility - if user is returned with token
        const { user, token } = response.data;
        setUser(user);
        api.setToken(token);
        localStorage.setItem('auth_token', token);
        return { success: true };
      }
      
      return { success: false };
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyEmail = async (userId: string, otp: string): Promise<boolean> => {
    try {
      setIsLoading(true);
      
      const response = await api.verifyEmail({ userId, otp });
      
      if (response.status === 'success' && response.data) {
        const { user, token } = response.data;
        setUser(user);
        api.setToken(token);
        localStorage.setItem('auth_token', token);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Email verification error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const resendVerification = async (userId: string): Promise<boolean> => {
    try {
      const response = await api.resendVerification(userId);
      return response.status === 'success';
    } catch (error) {
      console.error('Resend verification error:', error);
      return false;
    }
  };

  const forgotPassword = async (email: string): Promise<boolean> => {
    try {
      const response = await api.forgotPassword(email);
      return response.status === 'success';
    } catch (error) {
      console.error('Forgot password error:', error);
      return false;
    }
  };

  const resetPassword = async (token: string, password: string): Promise<boolean> => {
    try {
      const response = await api.resetPassword({ token, password });
      return response.status === 'success';
    } catch (error) {
      console.error('Reset password error:', error);
      return false;
    }
  };

  const updateUser = async (updates: Partial<User>): Promise<boolean> => {
    try {
      const response = await api.updateProfile(updates);
      
      if (response.status === 'success' && response.data?.user) {
        setUser(response.data.user);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Update user error:', error);
      return false;
    }
  };

  const logout = () => {
    // Disconnect WebSocket and cleanup
    webSocketService.disconnect();
    setUser(null);
    api.setToken(null);
    localStorage.removeItem('auth_token');
  };

  const getDashboardUrl = (): string => {
    if (!user) return '/';
    
    switch (user.role) {
      case 'mentor':
        return '/mentor-dashboard';
      case 'mentee':
        return '/mentee-dashboard';
      default:
        return '/dashboard';
    }
  };

  const value: AuthContextType = {
    user,
    login,
    register,
    verifyEmail,
    resendVerification,
    forgotPassword,
    resetPassword,
    logout,
    updateUser,
    isLoading,
    getDashboardUrl
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
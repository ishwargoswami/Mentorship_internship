const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// API Response Types
interface ApiResponse<T = any> {
  status: 'success' | 'error';
  message: string;
  data?: T;
  errors?: any[];
}

interface PaginatedResponse<T> {
  items: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalCount: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    limit: number;
  };
}

// User Types
export interface User {
  _id: string;
  name: string;
  email: string;
  avatar: string;
  bio?: string;
  location?: string;
  role: 'mentor' | 'mentee';
  isVerified?: boolean;
  isActive?: boolean;
  mentorProfile?: MentorProfile;
  menteeProfile?: MenteeProfile;
  stats?: UserStats;
  socialLinks?: SocialLinks;
  createdAt: string;
}

export interface MentorProfile {
  title?: string;
  company?: string;
  experience?: number;
  expertise: string[];
  languages: string[];
  hourlyRate?: number;
  responseTime?: string;
  sessionTypes: SessionType[];
  availability?: Availability;
}

export interface MenteeProfile {
  currentLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
  goals: string[];
  interests: string[];
  learningPreferences?: LearningPreferences;
}

export interface SessionType {
  name: string;
  duration: number;
  price: number;
  description: string;
}

export interface Availability {
  timezone?: string;
  weeklyHours?: number;
  schedule?: WeeklySchedule;
}

export interface WeeklySchedule {
  [key: string]: DaySchedule;
}

export interface DaySchedule {
  available: boolean;
  startTime?: string;
  endTime?: string;
}

export interface LearningPreferences {
  communicationStyle?: string;
  sessionFrequency?: string;
  focusAreas?: string[];
}

export interface UserStats {
  totalSessions?: number;
  rating?: {
    average: number;
    count: number;
  };
  successfulConnections?: number;
}

export interface SocialLinks {
  linkedin?: string;
  github?: string;
  twitter?: string;
  website?: string;
}

// Session Types
export interface Session {
  _id: string;
  mentor: User;
  mentee: User;
  title: string;
  description?: string;
  type: string;
  scheduledAt: string;
  duration: number;
  timezone: string;
  status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'rescheduled';
  price: number;
  currency: string;
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'failed';
  meetingLink?: string;
  meetingId?: string;
  menteeNotes?: string;
  mentorNotes?: string;
  createdAt: string;
  updatedAt: string;
}

// Message Types
export interface Message {
  _id: string;
  sender: User;
  recipient: User;
  content?: string;
  type: 'text' | 'file' | 'image' | 'voice' | 'session-booking' | 'system';
  status: 'sent' | 'delivered' | 'read' | 'failed';
  fileInfo?: FileInfo;
  voiceInfo?: VoiceInfo;
  sessionInfo?: SessionInfo;
  readAt?: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileInfo {
  originalName: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  url: string;
}

export interface VoiceInfo {
  duration: number;
  filePath: string;
  url: string;
}

export interface SessionInfo {
  sessionId: string;
  title: string;
  scheduledAt: string;
  duration: number;
  type: string;
  status: string;
}

// Dashboard Types
export interface DashboardStats {
  totalSessions?: number;
  completedSessions?: number;
  upcomingSessions?: number;
  totalMentors?: number;
  totalMentees?: number;
  totalEarnings?: number;
  thisMonthEarnings?: number;
  totalHoursLearned?: number;
  thisMonthHours?: number;
  averageRating?: number;
  totalReviews?: number;
  unreadMessages?: number;
  responseRate?: number;
  completionRate?: number;
  learningStreak?: number;
  goalsAchieved?: number;
}

export interface Activity {
  id: string;
  type: 'session' | 'message';
  action: string;
  participant: {
    name: string;
    avatar: string;
  };
  timestamp: string;
  metadata: any;
}

export interface Goal {
  _id: string;
  title: string;
  description?: string;
  progress: number;
  targetDate: string;
  priority: 'low' | 'medium' | 'high';
  category?: string;
  milestones?: string[];
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LearningPath {
  _id: string;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedHours: number;
  progress: number;
  lessons: Lesson[];
  mentor?: User;
  enrolled: boolean;
  createdAt: string;
}

export interface Lesson {
  _id: string;
  title: string;
  description?: string;
  type: 'video' | 'text' | 'quiz' | 'exercise';
  duration: number;
  completed: boolean;
  progress: number;
}

export interface Course {
  _id: string;
  title: string;
  description: string;
  thumbnail: string;
  difficulty: string;
  duration: string;
  rating: number;
  studentsCount: number;
  price?: number;
  mentor?: User;
}

export interface MentorConnection {
  _id: string;
  mentor: User;
  status: 'active' | 'inactive' | 'pending';
  sessionsCompleted: number;
  nextSession?: {
    date: string;
    time: string;
    title: string;
  };
  averageRating: number;
  connectedAt: string;
}

export interface Notification {
  _id: string;
  type: 'session' | 'message' | 'achievement' | 'reminder';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  read: boolean;
  createdAt: string;
  data?: any;
}

export interface Conversation {
  _id: string;
  participants: User[];
  type: 'direct' | 'group';
  title?: string;
  lastMessage?: EnhancedMessage;
  unreadCount: number;
  isArchived: boolean;
  isMuted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EnhancedMessage {
  _id: string;
  conversationId: string;
  sender: User;
  content: string;
  type: 'text' | 'file' | 'image' | 'voice' | 'session' | 'system';
  fileInfo?: FileInfo;
  voiceInfo?: VoiceInfo;
  sessionInfo?: SessionInfo;
  replyTo?: EnhancedMessage;
  reactions: MessageReaction[];
  readBy: MessageRead[];
  deliveredTo: string[];
  isEdited: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MessageReaction {
  _id: string;
  emoji: string;
  users: User[];
  count: number;
}

export interface MessageRead {
  userId: string;
  readAt: string;
}

export interface FileInfo {
  name: string;
  size: number;
  type: string;
  url: string;
  thumbnailUrl?: string;
  dimensions?: {
    width: number;
    height: number;
  };
}

export interface VoiceInfo {
  duration: number;
  waveform: number[];
  url: string;
  size: number;
}

export interface SessionInfo {
  sessionId: string;
  title: string;
  scheduledAt: string;
  duration: number;
  type: string;
  status: 'scheduled' | 'confirmed' | 'cancelled' | 'completed';
  meetingUrl?: string;
}

// API Class
class ApiService {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    this.token = localStorage.getItem('auth_token');
  }

  setToken(token: string | null) {
    this.token = token;
    if (token) {
      localStorage.setItem('auth_token', token);
    } else {
      localStorage.removeItem('auth_token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    console.log(`🔄 Making ${options.method || 'GET'} request to:`, url);
    console.log('📋 Headers:', headers);
    console.log('📄 Body:', options.body);

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      console.log('📡 Response status:', response.status, response.statusText);
      
      const responseText = await response.text();
      console.log('📄 Raw response:', responseText);
      
      let data: ApiResponse<T>;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('❌ JSON parse error:', parseError);
        throw new Error('Invalid JSON response from server');
      }

      if (!response.ok) {
        console.error('❌ Request failed with status:', response.status, data);
        throw new Error(data.message || 'API request failed');
      }

      console.log('✅ Request successful:', data);
      return data;
    } catch (error) {
      console.error('💥 API request error:', error);
      throw error;
    }
  }

  // Authentication APIs
  async register(userData: {
    name: string;
    email: string;
    password: string;
    role: 'mentor' | 'mentee';
    location?: string;
    bio?: string;
    mentorProfile?: Partial<MentorProfile>;
    menteeProfile?: Partial<MenteeProfile>;
  }): Promise<ApiResponse<{ user: User; token: string; role: string }>> {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials: {
    email: string;
    password: string;
  }): Promise<ApiResponse<{ user: User; token: string; role: string }>> {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getCurrentUser(): Promise<ApiResponse<{ user: User }>> {
    return this.request('/auth/me');
  }

  async updateProfile(updates: Partial<User>): Promise<ApiResponse<{ user: User }>> {
    return this.request('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Email verification APIs
  async verifyEmail(data: {
    userId: string;
    otp: string;
  }): Promise<ApiResponse<{ user: User; token: string; role: string }>> {
    return this.request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async resendVerification(userId: string): Promise<ApiResponse<{ message: string }>> {
    return this.request('/auth/resend-verification', {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  // Password reset APIs
  async forgotPassword(email: string): Promise<ApiResponse<{ message: string }>> {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async resetPassword(data: {
    token: string;
    password: string;
  }): Promise<ApiResponse<{ message: string }>> {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async changePassword(passwords: {
    currentPassword: string;
    newPassword: string;
  }): Promise<ApiResponse> {
    return this.request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(passwords),
    });
  }

  async getDashboardRedirect(): Promise<ApiResponse<{
    redirectUrl: string;
    role: string;
    message: string;
    user: User;
  }>> {
    return this.request('/auth/dashboard-redirect');
  }

  // Mentor APIs
  async getMentors(filters: {
    page?: number;
    limit?: number;
    search?: string;
    expertise?: string[];
    minRating?: number;
    maxPrice?: number;
    minPrice?: number;
    location?: string;
    languages?: string[];
    responseTime?: string;
    sortBy?: string;
  } = {}): Promise<ApiResponse<{
    mentors: any[];
    pagination: any;
    filters: any;
  }>> {
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(item => queryParams.append(key, item));
        } else {
          queryParams.append(key, value.toString());
        }
      }
    });
    
    return this.request(`/mentors?${queryParams.toString()}`);
  }



  async getFeaturedMentors(limit: number = 6): Promise<ApiResponse<{
    mentors: any[];
    total: number;
  }>> {
    return this.request(`/mentors/featured/list?limit=${limit}`);
  }

  // Session APIs
  async createSession(sessionData: {
    mentorId: string;
    title: string;
    description?: string;
    type: string;
    scheduledAt: string;
    duration: number;
    timezone?: string;
    price: number;
    menteeNotes?: string;
  }): Promise<ApiResponse<{ session: Session }>> {
    return this.request('/sessions', {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
  }

  async getSessions(filters: {
    status?: string;
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
    type?: string;
  } = {}): Promise<ApiResponse<{
    sessions: Session[];
    pagination: any;
  }>> {
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        queryParams.append(key, value.toString());
      }
    });
    
    return this.request(`/sessions?${queryParams.toString()}`);
  }

  async getSession(id: string): Promise<ApiResponse<{ session: Session }>> {
    return this.request(`/sessions/${id}`);
  }

  async updateSessionStatus(id: string, status: string, reason?: string): Promise<ApiResponse<{ session: Session }>> {
    return this.request(`/sessions/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, reason }),
    });
  }

  // Mentor Discovery and Connection APIs
  async getMentor(mentorId: string): Promise<ApiResponse<{ mentor: User }>> {
    return this.request(`/mentors/${mentorId}`);
  }

  async connectWithMentor(mentorId: string, message: string = ''): Promise<ApiResponse<{ connectionRequest: any }>> {
    return this.request(`/mentors/${mentorId}/connect`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  async getConnectionRequests(status?: 'pending' | 'accepted' | 'rejected'): Promise<ApiResponse<{
    requests: Array<{
      _id: string;
      mentor: User;
      mentee: User;
      message: string;
      status: 'pending' | 'accepted' | 'rejected';
      createdAt: string;
      updatedAt: string;
    }>;
  }>> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    
    return this.request(`/connection-requests?${params}`);
  }

  async respondToConnectionRequest(requestId: string, action: 'accept' | 'reject', message?: string): Promise<ApiResponse> {
    return this.request(`/connection-requests/${requestId}/${action}`, {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  }

  async getMyConnections(): Promise<ApiResponse<{
    connections: Array<{
      _id: string;
      mentor: User;
      mentee: User;
      connectedAt: string;
      lastInteraction: string;
      totalSessions: number;
      status: 'active' | 'paused' | 'ended';
    }>;
  }>> {
    return this.request('/connections');
  }

  async bookMentorSession(mentorId: string, sessionData: {
    sessionType: string;
    date: string;
    duration: number;
    notes?: string;
  }): Promise<ApiResponse<{ session: any }>> {
    return this.request(`/mentors/${mentorId}/book-session`, {
      method: 'POST',
      body: JSON.stringify(sessionData),
    });
  }

  async getMentorAvailability(mentorId: string, startDate?: string, endDate?: string): Promise<ApiResponse<{
    availability: Array<{
      date: string;
      slots: Array<{
        startTime: string;
        endTime: string;
        isAvailable: boolean;
        price: number;
      }>;
    }>;
  }>> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    return this.request(`/mentors/${mentorId}/availability?${params.toString()}`);
  }

  async rateMentor(mentorId: string, rating: number, review: string, sessionId?: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/mentors/${mentorId}/rate`, {
        method: 'POST',
        headers: await this.getHeaders(),
        body: JSON.stringify({ rating, review, sessionId }),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMentorReviews(mentorId: string, page: number = 1, limit: number = 10): Promise<ApiResponse<{
    reviews: Array<{
      _id: string;
      mentee: { name: string; avatar: string };
      rating: number;
      comment: string;
      sessionType: string;
      createdAt: string;
    }>;
    averageRating: number;
    totalReviews: number;
    pagination: { currentPage: number; totalPages: number; hasNext: boolean; hasPrev: boolean; };
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/mentors/${mentorId}/reviews?page=${page}&limit=${limit}`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getRecommendedMentors(limit: number = 10): Promise<ApiResponse<{
    mentors: User[];
    matchScores: Record<string, number>;
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/mentors/recommended?limit=${limit}`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async addMentorToFavorites(mentorId: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/favorites/mentors/${mentorId}`, {
        method: 'POST',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async removeMentorFromFavorites(mentorId: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/favorites/mentors/${mentorId}`, {
        method: 'DELETE',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getFavoriteMentors(): Promise<ApiResponse<{ mentors: User[] }>> {
    try {
      const response = await fetch(`${this.baseUrl}/favorites/mentors`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Mentor-specific APIs
  async getMentorDashboardStats(): Promise<ApiResponse<{
    stats: {
      totalEarnings: number;
      totalSessions: number;
      activeMentees: number;
      averageRating: number;
      monthlyEarnings: number;
      sessionsThisMonth: number;
      newMenteesThisMonth: number;
      completionRate: number;
    };
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/mentor/dashboard/stats`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMentorSessions(status?: 'upcoming' | 'completed' | 'cancelled', page: number = 1, limit: number = 20): Promise<ApiResponse<{
    sessions: Array<{
      _id: string;
      mentee: User;
      sessionType: string;
      scheduledAt: string;
      duration: number;
      status: 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'rescheduled';
      price: number;
      notes?: string;
      meetingLink?: string;
      rating?: number;
      feedback?: string;
    }>;
    total: number;
    pagination: { currentPage: number; totalPages: number; hasNext: boolean; hasPrev: boolean; };
  }>> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    params.append('page', page.toString());
    params.append('limit', limit.toString());
    
    return this.request(`/mentor/sessions?${params.toString()}`);
  }

  async updateSessionStatus(sessionId: string, status: 'completed' | 'cancelled', notes?: string): Promise<ApiResponse> {
    return this.request(`/sessions/${sessionId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, reason: notes })
    });
  }

  // Rating APIs
  async submitRating(ratingData: {
    sessionId: string;
    targetUserId: string;
    overallRating: number;
    categoryRatings?: Record<string, number>;
    review?: string;
    raterRole: 'mentor' | 'mentee';
  }): Promise<ApiResponse> {
    return this.request('/ratings', {
      method: 'POST',
      body: JSON.stringify(ratingData)
    });
  }

  async getRatings(userId: string, role?: 'mentor' | 'mentee'): Promise<ApiResponse<{
    ratings: Array<{
      _id: string;
      overallRating: number;
      review?: string;
      rater: {
        _id: string;
        name: string;
        avatar: string;
        role: 'mentor' | 'mentee';
      };
      session: {
        _id: string;
        title: string;
        scheduledAt: string;
      };
      categoryRatings?: Record<string, number>;
      createdAt: string;
    }>;
    stats: {
      averageRating: number;
      totalRatings: number;
      ratingDistribution: Record<number, number>;
    };
  }>> {
    const params = new URLSearchParams();
    if (role) params.append('role', role);
    
    return this.request(`/users/${userId}/ratings?${params.toString()}`);
  }

  async getSessionRating(sessionId: string): Promise<ApiResponse<{
    rating?: {
      _id: string;
      overallRating: number;
      review?: string;
      categoryRatings?: Record<string, number>;
      createdAt: string;
    };
  }>> {
    return this.request(`/sessions/${sessionId}/rating`);
  }

  async getMentorEarnings(period: 'week' | 'month' | 'year' = 'month'): Promise<ApiResponse<{
    earnings: {
      total: number;
      thisMonth: number;
      lastMonth: number;
      growth: number;
      breakdown: Array<{
        date: string;
        amount: number;
        sessions: number;
      }>;
      bySessionType: Array<{
        type: string;
        amount: number;
        count: number;
      }>;
    };
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/mentor/earnings?period=${period}`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMentorMentees(status?: 'active' | 'inactive', page: number = 1, limit: number = 20): Promise<ApiResponse<{
    mentees: Array<{
      _id: string;
      user: User;
      connectedAt: string;
      totalSessions: number;
      lastSession?: string;
      status: 'active' | 'inactive';
      averageRating?: number;
      totalSpent: number;
    }>;
    total: number;
    pagination: { currentPage: number; totalPages: number; hasNext: boolean; hasPrev: boolean; };
  }>> {
    try {
      const params = new URLSearchParams();
      if (status) params.append('status', status);
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      
      const response = await fetch(`${this.baseUrl}/mentor/mentees?${params}`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMentorAnalytics(period: 'week' | 'month' | 'year' = 'month'): Promise<ApiResponse<{
    analytics: {
      sessionTrends: Array<{ date: string; sessions: number; earnings: number; }>;
      ratingTrends: Array<{ date: string; rating: number; }>;
      menteeGrowth: Array<{ date: string; newMentees: number; totalMentees: number; }>;
      sessionTypeBreakdown: Array<{ type: string; count: number; percentage: number; }>;
      popularTimes: Array<{ hour: number; count: number; }>;
      completionRate: number;
      averageSessionDuration: number;
      repeatClientRate: number;
    };
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/mentor/analytics?period=${period}`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateMentorProfile(profileData: {
    title?: string;
    company?: string;
    bio?: string;
    expertise?: string[];
    sessionTypes?: Array<{ name: string; duration: number; price: number; }>;
    availability?: { timezone: string; slots: string[]; };
    hourlyRate?: number;
    responseTime?: string;
  }): Promise<ApiResponse<{ mentor: User }>> {
    try {
      const response = await fetch(`${this.baseUrl}/mentor/profile`, {
        method: 'PATCH',
        headers: await this.getHeaders(),
        body: JSON.stringify(profileData),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMentorAvailabilitySlots(): Promise<ApiResponse<{
    availability: Array<{
      date: string;
      slots: Array<{
        startTime: string;
        endTime: string;
        isAvailable: boolean;
        isBooked: boolean;
        sessionId?: string;
      }>;
    }>;
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/mentor/availability`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async updateMentorAvailability(availability: {
    date: string;
    slots: Array<{
      startTime: string;
      endTime: string;
      isAvailable: boolean;
    }>;
  }[]): Promise<ApiResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/mentor/availability`, {
        method: 'PUT',
        headers: await this.getHeaders(),
        body: JSON.stringify({ availability }),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async getMentorNotifications(page: number = 1, limit: number = 20): Promise<ApiResponse<{
    notifications: Array<{
      _id: string;
      type: 'booking' | 'message' | 'review' | 'connection' | 'cancellation';
      title: string;
      message: string;
      data?: any;
      read: boolean;
      createdAt: string;
    }>;
    unreadCount: number;
    total: number;
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/mentor/notifications?page=${page}&limit=${limit}`, {
        method: 'GET',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  async markMentorNotificationAsRead(notificationId: string): Promise<ApiResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/mentor/notifications/${notificationId}/read`, {
        method: 'PATCH',
        headers: await this.getHeaders(),
      });
      return await this.handleResponse(response);
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Enhanced Message APIs
  async getConversations(page: number = 1, limit: number = 20): Promise<ApiResponse<{
    conversations: Conversation[];
    total: number;
    pagination: {
      currentPage: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }>> {
    return this.request(`/messages/conversations?page=${page}&limit=${limit}`);
  }

  async getConversation(conversationId: string, page: number = 1, limit: number = 50): Promise<ApiResponse<{
    conversation: Conversation;
    messages: EnhancedMessage[];
    participant: User;
    total: number;
    pagination: {
      currentPage: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }>> {
    return this.request(`/messages/conversations/${conversationId}?page=${page}&limit=${limit}`);
  }

  async createConversation(participantId: string): Promise<ApiResponse<{
    conversation: Conversation;
  }>> {
    console.log('📝 API: Creating conversation with participant:', participantId);
    return this.request('/messages/conversations', {
      method: 'POST',
      body: JSON.stringify({ participantId }),
    });
  }

  async getConversations(): Promise<ApiResponse<{
    conversations: Conversation[];
  }>> {
    console.log('📋 API: Fetching conversations');
    return this.request('/messages/conversations');
  }

  async getConversation(conversationId: string): Promise<ApiResponse<{
    messages: EnhancedMessage[];
    participant?: any;
  }>> {
    console.log('📨 API: Fetching conversation:', conversationId);
    return this.request(`/messages/conversation/${conversationId}`);
  }

  async markConversationAsRead(conversationId: string): Promise<ApiResponse> {
    console.log('👁️ API: Marking conversation as read:', conversationId);
    return this.request(`/messages/conversations/${conversationId}/read`, {
      method: 'PUT'
    });
  }

  async sendMessage(messageData: {
    conversationId: string;
    content?: string;
    type: 'text' | 'file' | 'image' | 'voice' | 'session';
    fileInfo?: FileInfo;
    voiceInfo?: VoiceInfo;
    sessionInfo?: SessionInfo;
    replyTo?: string;
  }): Promise<ApiResponse<{ message: EnhancedMessage }>> {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async editMessage(messageId: string, content: string): Promise<ApiResponse<{ message: EnhancedMessage }>> {
    console.log('✏️ API: Editing message:', messageId);
    return this.request(`/messages/${messageId}/edit`, {
      method: 'PUT',
      body: JSON.stringify({ content }),
    });
  }

  async deleteMessage(messageId: string): Promise<ApiResponse> {
    console.log('🗑️ API: Deleting message:', messageId);
    return this.request(`/messages/${messageId}`, {
      method: 'DELETE'
    });
  }

  async addMessageReaction(messageId: string, emoji: string): Promise<ApiResponse> {
    console.log('😊 API: Adding reaction to message:', messageId, emoji);
    return this.request(`/messages/${messageId}/reactions`, {
      method: 'POST',
      body: JSON.stringify({ emoji })
    });
  }

  async removeMessageReaction(messageId: string, emoji: string): Promise<ApiResponse> {
    console.log('🚫 API: Removing reaction from message:', messageId, emoji);
    return this.request(`/messages/${messageId}/reactions`, {
      method: 'DELETE',
      body: JSON.stringify({ emoji })
    });
  }

  async markMessageAsRead(messageId: string): Promise<ApiResponse> {
    return this.request(`/messages/${messageId}/read`, {
      method: 'PUT',
    });
  }

  async markConversationAsRead(conversationId: string): Promise<ApiResponse> {
    return this.request(`/messages/conversations/${conversationId}/read`, {
      method: 'PUT',
    });
  }

  async getUnreadCount(): Promise<ApiResponse<{ unreadCount: number }>> {
    return this.request('/messages/unread-count');
  }

  async searchMessages(query: string, conversationId?: string): Promise<ApiResponse<{
    messages: EnhancedMessage[];
    total: number;
  }>> {
    const params = new URLSearchParams({ query });
    if (conversationId) {
      params.append('conversationId', conversationId);
    }
    return this.request(`/messages/search?${params.toString()}`);
  }

  async uploadMessageFile(file: File, conversationId: string): Promise<ApiResponse<{
    url: string;
    fileInfo: FileInfo;
  }>> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('conversationId', conversationId);

    return this.request('/messages/upload', {
      method: 'POST',
      body: formData,
      headers: {
        // Don't set Content-Type for FormData, let browser set it
      } as any,
    });
  }

  async getMessageReactions(messageId: string): Promise<ApiResponse<{
    reactions: MessageReaction[];
  }>> {
    return this.request(`/messages/${messageId}/reactions`);
  }

  async addMessageReaction(messageId: string, emoji: string): Promise<ApiResponse<{
    reaction: MessageReaction;
  }>> {
    return this.request(`/messages/${messageId}/reactions`, {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    });
  }

  async removeMessageReaction(messageId: string, emoji: string): Promise<ApiResponse> {
    return this.request(`/messages/${messageId}/reactions`, {
      method: 'DELETE',
      body: JSON.stringify({ emoji }),
    });
  }

  // Typing indicators
  async sendTypingIndicator(conversationId: string, isTyping: boolean): Promise<ApiResponse> {
    return this.request('/messages/typing', {
      method: 'POST',
      body: JSON.stringify({ conversationId, isTyping }),
    });
  }

  // Block/Unblock users
  async blockUser(userId: string): Promise<ApiResponse> {
    return this.request(`/users/${userId}/block`, {
      method: 'POST',
    });
  }

  async unblockUser(userId: string): Promise<ApiResponse> {
    return this.request(`/users/${userId}/unblock`, {
      method: 'POST',
    });
  }

  async getBlockedUsers(): Promise<ApiResponse<{
    users: User[];
  }>> {
    return this.request('/users/blocked');
  }

  // Dashboard APIs
  async getDashboardStats(): Promise<ApiResponse<{
    stats: DashboardStats;
    role: string;
  }>> {
    return this.request('/dashboard/stats');
  }

  async getRecentActivity(limit: number = 10): Promise<ApiResponse<{
    activities: Activity[];
    total: number;
  }>> {
    return this.request(`/dashboard/recent-activity?limit=${limit}`);
  }

  async getUpcomingSessions(limit: number = 5): Promise<ApiResponse<{
    sessions: Session[];
    total: number;
  }>> {
    return this.request(`/dashboard/upcoming-sessions?limit=${limit}`);
  }

  async getProgressChart(period: string = 'month'): Promise<ApiResponse<{
    progressData: any[];
    period: string;
    total: number;
  }>> {
    return this.request(`/dashboard/progress-chart?period=${period}`);
  }

  // Goals APIs
  async getGoals(): Promise<ApiResponse<{
    goals: Goal[];
    total: number;
  }>> {
    return this.request('/goals');
  }

  async createGoal(goalData: {
    title: string;
    description?: string;
    targetDate: string;
    priority: 'low' | 'medium' | 'high';
    category?: string;
    milestones?: string[];
  }): Promise<ApiResponse<{ goal: Goal }>> {
    return this.request('/goals', {
      method: 'POST',
      body: JSON.stringify(goalData),
    });
  }

  async updateGoal(id: string, updates: Partial<Goal>): Promise<ApiResponse<{ goal: Goal }>> {
    return this.request(`/goals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteGoal(id: string): Promise<ApiResponse> {
    return this.request(`/goals/${id}`, {
      method: 'DELETE',
    });
  }

  async updateGoalProgress(id: string, progress: number): Promise<ApiResponse<{ goal: Goal }>> {
    return this.request(`/goals/${id}/progress`, {
      method: 'PUT',
      body: JSON.stringify({ progress }),
    });
  }

  // Learning Paths APIs
  async getLearningPaths(): Promise<ApiResponse<{
    learningPaths: LearningPath[];
    total: number;
  }>> {
    return this.request('/learning-paths');
  }

  async enrollInLearningPath(pathId: string): Promise<ApiResponse<{ enrollment: any }>> {
    return this.request(`/learning-paths/${pathId}/enroll`, {
      method: 'POST',
    });
  }

  async updateLearningProgress(pathId: string, lessonId: string, progress: number): Promise<ApiResponse> {
    return this.request(`/learning-paths/${pathId}/lessons/${lessonId}/progress`, {
      method: 'PUT',
      body: JSON.stringify({ progress }),
    });
  }

  async getRecommendedCourses(limit: number = 6): Promise<ApiResponse<{
    courses: Course[];
    total: number;
  }>> {
    return this.request(`/courses/recommended?limit=${limit}`);
  }

  // Mentee-specific mentor APIs
  async getMyMentors(): Promise<ApiResponse<{
    mentors: MentorConnection[];
    total: number;
  }>> {
    return this.request('/connections/my-mentors');
  }

  async connectWithMentor(mentorId: string, message?: string): Promise<ApiResponse<{ connection: any }>> {
    return this.request('/mentee/connect', {
      method: 'POST',
      body: JSON.stringify({ mentorId, message }),
    });
  }



  // Notifications APIs
  async getNotifications(limit: number = 20): Promise<ApiResponse<{
    notifications: Notification[];
    total: number;
    unreadCount: number;
  }>> {
    return this.request(`/notifications?limit=${limit}`);
  }

  async markNotificationAsRead(id: string): Promise<ApiResponse> {
    return this.request(`/notifications/${id}/read`, {
      method: 'PUT',
    });
  }

  async markAllNotificationsAsRead(): Promise<ApiResponse> {
    return this.request('/notifications/read-all', {
      method: 'PUT',
    });
  }

  // Quick Actions APIs
  async quickScheduleSession(mentorId: string): Promise<ApiResponse<{ sessionUrl: string }>> {
    return this.request('/quick-actions/schedule-session', {
      method: 'POST',
      body: JSON.stringify({ mentorId }),
    });
  }

  async quickFindMentors(interests: string[]): Promise<ApiResponse<{ mentors: any[] }>> {
    return this.request('/quick-actions/find-mentors', {
      method: 'POST',
      body: JSON.stringify({ interests }),
    });
  }

  async quickSetGoal(goalData: any): Promise<ApiResponse<{ goal: Goal }>> {
    return this.request('/quick-actions/set-goal', {
      method: 'POST',
      body: JSON.stringify(goalData),
    });
  }

  // Mentor-specific APIs
  async getMentorDashboardStats(): Promise<ApiResponse<{
    stats: DashboardStats;
  }>> {
    return this.request('/mentor/dashboard/stats');
  }

  async getMentorSessions(status?: string, page?: number, limit?: number): Promise<ApiResponse<{
    sessions: Session[];
    pagination: any;
  }>> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    
    return this.request(`/mentor/sessions?${params.toString()}`);
  }

  async getMentorMentees(status?: string, page?: number, limit?: number): Promise<ApiResponse<{
    mentees: any[];
    pagination: any;
  }>> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    
    return this.request(`/mentor/mentees?${params.toString()}`);
  }

  async getMentorNotifications(page?: number, limit?: number): Promise<ApiResponse<{
    notifications: Notification[];
    total: number;
    unreadCount: number;
    pagination: any;
  }>> {
    const params = new URLSearchParams();
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    
    return this.request(`/mentor/notifications?${params.toString()}`);
  }

  async getMentorEarnings(period?: string): Promise<ApiResponse<{
    earnings: any[];
    summary: any;
  }>> {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    
    return this.request(`/mentor/earnings?${params.toString()}`);
  }

  async getMentorAnalytics(period?: string): Promise<ApiResponse<{
    sessionAnalytics: any[];
    sessionTypes: any[];
    responseMetrics: any;
    period: string;
  }>> {
    const params = new URLSearchParams();
    if (period) params.append('period', period);
    
    return this.request(`/mentor/analytics?${params.toString()}`);
  }

  // Learning Paths APIs
  async getLearningPaths(): Promise<ApiResponse<{
    learningPaths: LearningPath[];
    total: number;
  }>> {
    return this.request('/learning-paths');
  }

  async enrollInLearningPath(pathId: string): Promise<ApiResponse<{ enrollment: any }>> {
    return this.request(`/learning-paths/${pathId}/enroll`, {
      method: 'POST',
    });
  }

  async updateLearningProgress(pathId: string, lessonId: string, progress: number): Promise<ApiResponse> {
    return this.request(`/learning-paths/${pathId}/lessons/${lessonId}/progress`, {
      method: 'PUT',
      body: JSON.stringify({ progress }),
    });
  }

  async getRecommendedCourses(limit: number = 6): Promise<ApiResponse<{
    courses: Course[];
    total: number;
  }>> {
    return this.request(`/courses/recommended?limit=${limit}`);
  }

  // Mentee-specific mentor APIs
  async getMyMentors(): Promise<ApiResponse<{
    mentors: MentorConnection[];
    total: number;
  }>> {
    return this.request('/connections/my-mentors');
  }

  async connectWithMentor(mentorId: string, message?: string): Promise<ApiResponse<{ connection: any }>> {
    return this.request('/mentee/connect', {
      method: 'POST',
      body: JSON.stringify({ mentorId, message }),
    });
  }

  // Conference APIs
  async getConferenceDetails(sessionId: string): Promise<ApiResponse<any>> {
    return this.request(`/conference/${sessionId}`);
  }

  async startConference(sessionId: string): Promise<ApiResponse<any>> {
    return this.request(`/conference/${sessionId}/start`, {
      method: 'POST',
    });
  }

  async endConference(sessionId: string, duration?: number, summary?: string): Promise<ApiResponse<any>> {
    return this.request(`/conference/${sessionId}/end`, {
      method: 'POST',
      body: JSON.stringify({ duration, summary }),
    });
  }

  async joinConference(sessionId: string): Promise<ApiResponse<any>> {
    return this.request(`/conference/${sessionId}/join`, {
      method: 'POST',
    });
  }

  async leaveConference(sessionId: string): Promise<ApiResponse<any>> {
    return this.request(`/conference/${sessionId}/leave`, {
      method: 'POST',
    });
  }

  // File Upload APIs
  async uploadFile(file: File, type: string = 'message-attachment'): Promise<ApiResponse<{ file: any }>> {
    const formData = new FormData();
    formData.append('attachment', file);

    return fetch(`${this.baseURL}/upload/${type}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
      },
      body: formData,
    }).then(response => response.json());
  }

  async uploadMultipleFiles(files: File[]): Promise<ApiResponse<{ files: any[]; count: number }>> {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    return fetch(`${this.baseURL}/upload/multiple`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.getToken()}`,
      },
      body: formData,
    }).then(response => response.json());
  }

  async deleteFile(filename: string): Promise<ApiResponse> {
    return this.request(`/upload/file/${filename}`, {
      method: 'DELETE',
    });
  }

  async getUserFiles(category?: string, page?: number, limit?: number): Promise<ApiResponse<{
    files: any[];
    pagination: any;
  }>> {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (page) params.append('page', page.toString());
    if (limit) params.append('limit', limit.toString());
    
    return this.request(`/upload/user-files?${params.toString()}`);
  }

  // Connection APIs
  async sendConnectionRequest(mentorId: string, connectionData: {
    requestMessage?: string;
    connectionType?: 'mentorship' | 'consultation' | 'collaboration';
    duration?: '1-month' | '3-months' | '6-months' | 'ongoing';
    goals?: string[];
    preferredSchedule?: {
      frequency?: 'weekly' | 'bi-weekly' | 'monthly' | 'as-needed';
      duration?: number;
      timezone?: string;
    };
  }): Promise<ApiResponse<{ connection: any }>> {
    const payload = {
      mentorId,
      ...connectionData
    };
    
    console.log('🌐 API: Sending connection request to /connections/send');
    console.log('📦 Payload:', payload);
    console.log('🔑 Auth token present:', !!this.token);
    console.log('🎯 Full URL:', `${this.baseURL}/connections/send`);
    
    return this.request('/connections/send', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async getReceivedConnections(status: string = 'pending', page: number = 1, limit: number = 10): Promise<ApiResponse<{
    connections: any[];
    pagination: any;
  }>> {
    const params = new URLSearchParams({
      status,
      page: page.toString(),
      limit: limit.toString()
    });
    
    return this.request(`/connections/received?${params.toString()}`);
  }

  async getSentConnections(status: string = 'all', page: number = 1, limit: number = 10): Promise<ApiResponse<{
    connections: any[];
    pagination: any;
  }>> {
    const params = new URLSearchParams({
      status,
      page: page.toString(),
      limit: limit.toString()
    });
    
    return this.request(`/connections/sent?${params.toString()}`);
  }

  async acceptConnectionRequest(connectionId: string, responseMessage?: string): Promise<ApiResponse<{ connection: any }>> {
    return this.request(`/connections/${connectionId}/accept`, {
      method: 'PUT',
      body: JSON.stringify({ responseMessage })
    });
  }

  async rejectConnectionRequest(connectionId: string, responseMessage?: string): Promise<ApiResponse<{ connection: any }>> {
    return this.request(`/connections/${connectionId}/reject`, {
      method: 'PUT',
      body: JSON.stringify({ responseMessage })
    });
  }

  async cancelConnection(connectionId: string): Promise<ApiResponse<{ connection: any }>> {
    return this.request(`/connections/${connectionId}`, {
      method: 'DELETE'
    });
  }

  async getMyMentors(): Promise<ApiResponse<{ mentors: any[] }>> {
    return this.request('/connections/my-mentors');
  }

  async getMyMentees(): Promise<ApiResponse<{ mentees: any[] }>> {
    return this.request('/connections/my-mentees');
  }

  async getConnectionDetails(connectionId: string): Promise<ApiResponse<{ connection: any }>> {
    return this.request(`/connections/${connectionId}`);
  }
}

// Create and export API instance
export const api = new ApiService(API_BASE_URL);

// Export types and utilities
export type { ApiResponse, PaginatedResponse };
export default api;

// Local Storage Service for MentorMe Platform
export interface LocalConnection {
  id: string;
  mentorId: string;
  menteeId: string;
  mentorName: string;
  menteeName: string;
  mentorAvatar: string;
  menteeAvatar: string;
  mentorTitle: string;
  menteeTitle: string;
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  requestMessage: string;
  responseMessage?: string;
  connectionType: 'mentorship' | 'consultation' | 'collaboration';
  duration: '1-month' | '3-months' | '6-months' | 'ongoing';
  goals: string[];
  requestedAt: string;
  respondedAt?: string;
}

export interface LocalSession {
  id: string;
  mentorId: string;
  menteeId: string;
  mentorName: string;
  menteeName: string;
  mentorAvatar: string;
  menteeAvatar: string;
  title: string;
  description: string;
  type: 'career-strategy' | 'interview-prep' | 'code-review' | 'general';
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  scheduledAt: string;
  duration: number; // in minutes
  price: number;
  currency: string;
  paymentStatus: 'pending' | 'paid' | 'refunded' | 'failed';
  meetingUrl?: string;
  notes?: string;
  feedback?: {
    rating: number;
    comment: string;
  };
}

export interface LocalProfile {
  id: string;
  name: string;
  email: string;
  role: 'mentor' | 'mentee';
  avatar: string;
  bio: string;
  location: string;
  phone: string;
  website: string;
  title: string;
  company: string;
  expertise: string[];
  hourlyRate?: number;
  languages: string[];
  timezone: string;
  joinedAt: string;
  stats: {
    totalSessions: number;
    totalEarnings: number;
    rating: number;
    totalReviews: number;
  };
}

export interface LocalSettings {
  notifications: {
    emailNotifications: boolean;
    pushNotifications: boolean;
    sessionReminders: boolean;
    messageNotifications: boolean;
    marketingEmails: boolean;
    weeklyDigest: boolean;
  };
  privacy: {
    profileVisibility: 'public' | 'private' | 'connections-only';
    showEmail: boolean;
    showPhone: boolean;
    allowDirectMessages: boolean;
    allowSessionBookings: boolean;
    showOnlineStatus: boolean;
  };
  preferences: {
    darkMode: boolean;
    language: string;
    timezone: string;
    currency: string;
  };
}

class LocalStorageService {
  private getKey(key: string): string {
    return `mentorme_${key}`;
  }

  // Generic storage methods
  private setItem<T>(key: string, data: T): void {
    localStorage.setItem(this.getKey(key), JSON.stringify(data));
  }

  private getItem<T>(key: string): T | null {
    const item = localStorage.getItem(this.getKey(key));
    return item ? JSON.parse(item) : null;
  }

  // Initialize with sample data
  initializeData(userId: string, userRole: 'mentor' | 'mentee'): void {
    if (!this.getItem('initialized')) {
      this.initializeSampleData(userId, userRole);
      this.setItem('initialized', true);
    }
  }

  private initializeSampleData(userId: string, userRole: 'mentor' | 'mentee'): void {
    // Sample connections
    const sampleConnections: LocalConnection[] = [
      {
        id: '1',
        mentorId: userRole === 'mentor' ? userId : 'mentor_1',
        menteeId: userRole === 'mentee' ? userId : 'mentee_1',
        mentorName: userRole === 'mentor' ? 'You' : 'Priya Sharma',
        menteeName: userRole === 'mentee' ? 'You' : 'Rahul Kumar',
        mentorAvatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150',
        menteeAvatar: 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150',
        mentorTitle: 'Senior Software Engineer at TCS',
        menteeTitle: 'Junior Developer at Infosys',
        status: 'accepted',
        requestMessage: 'Hi, I would love to learn from your experience in React development.',
        responseMessage: 'Happy to help! Let\'s schedule our first session.',
        connectionType: 'mentorship',
        duration: '3-months',
        goals: ['Learn React', 'Improve coding skills', 'Career guidance'],
        requestedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        respondedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '2',
        mentorId: userRole === 'mentor' ? userId : 'mentor_2',
        menteeId: userRole === 'mentee' ? userId : 'mentee_2',
        mentorName: userRole === 'mentor' ? 'You' : 'Amit Patel',
        menteeName: userRole === 'mentee' ? 'You' : 'Sneha Singh',
        mentorAvatar: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=150',
        menteeAvatar: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150',
        mentorTitle: 'Product Manager at Wipro',
        menteeTitle: 'Business Analyst at Accenture',
        status: 'pending',
        requestMessage: 'I am interested in transitioning to product management. Can you guide me?',
        connectionType: 'consultation',
        duration: '1-month',
        goals: ['Career transition', 'Product management skills'],
        requestedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      }
    ];

    // Sample sessions
    const sampleSessions: LocalSession[] = [
      {
        id: '1',
        mentorId: userRole === 'mentor' ? userId : 'mentor_1',
        menteeId: userRole === 'mentee' ? userId : 'mentee_1',
        mentorName: userRole === 'mentor' ? 'You' : 'Priya Sharma',
        menteeName: userRole === 'mentee' ? 'You' : 'Rahul Kumar',
        mentorAvatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150',
        menteeAvatar: 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150',
        title: 'React Fundamentals Discussion',
        description: 'Introduction to React concepts and best practices',
        type: 'career-strategy',
        status: 'completed',
        scheduledAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        duration: 60,
        price: 4000,
        currency: 'INR',
        paymentStatus: 'paid',
        notes: 'Great session! Covered React hooks and state management.',
        feedback: {
          rating: 5,
          comment: 'Very helpful session. Learned a lot about React best practices.'
        }
      },
      {
        id: '2',
        mentorId: userRole === 'mentor' ? userId : 'mentor_1',
        menteeId: userRole === 'mentee' ? userId : 'mentee_1',
        mentorName: userRole === 'mentor' ? 'You' : 'Priya Sharma',
        menteeName: userRole === 'mentee' ? 'You' : 'Rahul Kumar',
        mentorAvatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150',
        menteeAvatar: 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150',
        title: 'Code Review Session',
        description: 'Review of portfolio project and feedback',
        type: 'code-review',
        status: 'scheduled',
        scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        duration: 45,
        price: 3000,
        currency: 'INR',
        paymentStatus: 'paid',
        meetingUrl: 'https://meet.google.com/abc-defg-hij'
      }
    ];

    // Sample profile
    const sampleProfile: LocalProfile = {
      id: userId,
      name: userRole === 'mentor' ? 'Priya Sharma' : 'Rahul Kumar',
      email: userRole === 'mentor' ? 'priya.sharma@example.com' : 'rahul.kumar@example.com',
      role: userRole,
      avatar: userRole === 'mentor' 
        ? 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150'
        : 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150',
      bio: userRole === 'mentor' 
        ? 'Senior Software Engineer with 8+ years of experience in React, Node.js, and system design. Passionate about mentoring and helping developers grow their careers.'
        : 'Junior Developer eager to learn and grow in the tech industry. Interested in full-stack development and modern web technologies.',
      location: 'Bangalore, Karnataka, India',
      phone: '+91 98765 43210',
      website: 'https://portfolio-example.com',
      title: userRole === 'mentor' ? 'Senior Software Engineer' : 'Junior Developer',
      company: userRole === 'mentor' ? 'TCS' : 'Infosys',
      expertise: userRole === 'mentor' 
        ? ['React', 'Node.js', 'JavaScript', 'System Design', 'Leadership']
        : ['JavaScript', 'HTML', 'CSS', 'React Basics'],
      hourlyRate: userRole === 'mentor' ? 4000 : undefined,
      languages: ['English', 'Hindi'],
      timezone: 'Asia/Kolkata',
      joinedAt: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000).toISOString(),
      stats: {
        totalSessions: userRole === 'mentor' ? 45 : 12,
        totalEarnings: userRole === 'mentor' ? 180000 : 0,
        rating: userRole === 'mentor' ? 4.8 : 4.5,
        totalReviews: userRole === 'mentor' ? 38 : 8
      }
    };

    // Sample settings
    const sampleSettings: LocalSettings = {
      notifications: {
        emailNotifications: true,
        pushNotifications: true,
        sessionReminders: true,
        messageNotifications: true,
        marketingEmails: false,
        weeklyDigest: true
      },
      privacy: {
        profileVisibility: 'public',
        showEmail: false,
        showPhone: false,
        allowDirectMessages: true,
        allowSessionBookings: true,
        showOnlineStatus: true
      },
      preferences: {
        darkMode: false,
        language: 'en',
        timezone: 'Asia/Kolkata',
        currency: 'INR'
      }
    };

    this.setConnections(sampleConnections);
    this.setSessions(sampleSessions);
    this.setProfile(sampleProfile);
    this.setSettings(sampleSettings);
  }

  // Connection methods
  getConnections(): LocalConnection[] {
    return this.getItem<LocalConnection[]>('connections') || [];
  }

  setConnections(connections: LocalConnection[]): void {
    this.setItem('connections', connections);
  }

  addConnection(connection: LocalConnection): void {
    const connections = this.getConnections();
    connections.push(connection);
    this.setConnections(connections);
  }

  updateConnection(id: string, updates: Partial<LocalConnection>): void {
    const connections = this.getConnections();
    const index = connections.findIndex(c => c.id === id);
    if (index !== -1) {
      connections[index] = { ...connections[index], ...updates };
      this.setConnections(connections);
    }
  }

  // Session methods
  getSessions(): LocalSession[] {
    return this.getItem<LocalSession[]>('sessions') || [];
  }

  setSessions(sessions: LocalSession[]): void {
    this.setItem('sessions', sessions);
  }

  addSession(session: LocalSession): void {
    const sessions = this.getSessions();
    sessions.push(session);
    this.setSessions(sessions);
  }

  updateSession(id: string, updates: Partial<LocalSession>): void {
    const sessions = this.getSessions();
    const index = sessions.findIndex(s => s.id === id);
    if (index !== -1) {
      sessions[index] = { ...sessions[index], ...updates };
      this.setSessions(sessions);
    }
  }

  // Profile methods
  getProfile(): LocalProfile | null {
    return this.getItem<LocalProfile>('profile');
  }

  setProfile(profile: LocalProfile): void {
    this.setItem('profile', profile);
  }

  updateProfile(updates: Partial<LocalProfile>): void {
    const profile = this.getProfile();
    if (profile) {
      this.setProfile({ ...profile, ...updates });
    }
  }

  // Settings methods
  getSettings(): LocalSettings | null {
    return this.getItem<LocalSettings>('settings');
  }

  setSettings(settings: LocalSettings): void {
    this.setItem('settings', settings);
  }

  updateSettings(updates: Partial<LocalSettings>): void {
    const settings = this.getSettings();
    if (settings) {
      this.setSettings({ ...settings, ...updates });
    }
  }

  // Clear all data
  clearAll(): void {
    const keys = ['connections', 'sessions', 'profile', 'settings', 'initialized'];
    keys.forEach(key => localStorage.removeItem(this.getKey(key)));
  }
}

export const localStorageService = new LocalStorageService();



import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { 
  localStorageService, 
  LocalConnection, 
  LocalSession, 
  LocalProfile, 
  LocalSettings 
} from '../services/localStorage';

interface LocalDataContextType {
  // Data
  connections: LocalConnection[];
  sessions: LocalSession[];
  profile: LocalProfile | null;
  settings: LocalSettings | null;
  
  // Loading states
  isLoading: boolean;
  
  // Connection methods
  sendConnectionRequest: (mentorId: string, message: string, goals: string[]) => Promise<void>;
  acceptConnection: (connectionId: string, message?: string) => Promise<void>;
  rejectConnection: (connectionId: string, message?: string) => Promise<void>;
  cancelConnection: (connectionId: string) => Promise<void>;
  
  // Session methods
  createSession: (session: Omit<LocalSession, 'id'>) => Promise<void>;
  updateSessionStatus: (sessionId: string, status: LocalSession['status']) => Promise<void>;
  addSessionFeedback: (sessionId: string, feedback: { rating: number; comment: string }) => Promise<void>;
  
  // Profile methods
  updateProfile: (updates: Partial<LocalProfile>) => Promise<void>;
  
  // Settings methods
  updateSettings: (updates: Partial<LocalSettings>) => Promise<void>;
  
  // Utility methods
  refreshData: () => Promise<void>;
}

const LocalDataContext = createContext<LocalDataContextType | undefined>(undefined);

interface LocalDataProviderProps {
  children: ReactNode;
}

export const LocalDataProvider: React.FC<LocalDataProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [connections, setConnections] = useState<LocalConnection[]>([]);
  const [sessions, setSessions] = useState<LocalSession[]>([]);
  const [profile, setProfile] = useState<LocalProfile | null>(null);
  const [settings, setSettings] = useState<LocalSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize data when user logs in
  useEffect(() => {
    if (user) {
      initializeData();
    } else {
      // Clear data when user logs out
      setConnections([]);
      setSessions([]);
      setProfile(null);
      setSettings(null);
      setIsLoading(false);
    }
  }, [user]);

  const initializeData = async () => {
    setIsLoading(true);
    try {
      if (user) {
        // Initialize local storage with sample data if needed
        localStorageService.initializeData(user.id, user.role);
        
        // Load data from local storage
        await refreshData();
      }
    } catch (error) {
      console.error('Error initializing data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = async () => {
    try {
      const loadedConnections = localStorageService.getConnections();
      const loadedSessions = localStorageService.getSessions();
      const loadedProfile = localStorageService.getProfile();
      const loadedSettings = localStorageService.getSettings();

      // Filter data based on current user
      if (user) {
        const userConnections = loadedConnections.filter(
          c => c.mentorId === user.id || c.menteeId === user.id
        );
        const userSessions = loadedSessions.filter(
          s => s.mentorId === user.id || s.menteeId === user.id
        );

        setConnections(userConnections);
        setSessions(userSessions);
        setProfile(loadedProfile);
        setSettings(loadedSettings);
      }
    } catch (error) {
      console.error('Error refreshing data:', error);
    }
  };

  // Connection methods
  const sendConnectionRequest = async (mentorId: string, message: string, goals: string[]) => {
    if (!user) return;

    // Create mentor details based on mentorId (in a real app, would fetch from API)
    const mentorDetails = getMentorDetails(mentorId);

    const newConnection: LocalConnection = {
      id: Date.now().toString(),
      mentorId,
      menteeId: user.id,
      mentorName: mentorDetails.name,
      menteeName: user.name,
      mentorAvatar: mentorDetails.avatar,
      menteeAvatar: user.avatar || 'https://images.pexels.com/photos/3771118/pexels-photo-3771118.jpeg?auto=compress&cs=tinysrgb&w=150',
      mentorTitle: mentorDetails.title,
      menteeTitle: user.title || 'Developer',
      status: 'pending',
      requestMessage: message,
      connectionType: 'mentorship',
      duration: '3-months',
      goals,
      requestedAt: new Date().toISOString(),
    };

    localStorageService.addConnection(newConnection);
    await refreshData();
  };

  // Helper function to get mentor details (mock data)
  const getMentorDetails = (mentorId: string) => {
    const mentorDatabase = {
      '1': { name: 'Priya Sharma', title: 'Senior Software Engineer at TCS', avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150' },
      '2': { name: 'Amit Patel', title: 'Product Manager at Wipro', avatar: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=150' },
      '3': { name: 'Sneha Singh', title: 'Tech Lead at Infosys', avatar: 'https://images.pexels.com/photos/3756679/pexels-photo-3756679.jpeg?auto=compress&cs=tinysrgb&w=150' },
      '4': { name: 'Rahul Kumar', title: 'Senior Developer at Accenture', avatar: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=150' },
      '5': { name: 'Ananya Gupta', title: 'Engineering Manager at HCL', avatar: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=150' },
    };

    return mentorDatabase[mentorId as keyof typeof mentorDatabase] || {
      name: 'Mentor',
      title: 'Senior Engineer',
      avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150'
    };
  };

  const acceptConnection = async (connectionId: string, message?: string) => {
    localStorageService.updateConnection(connectionId, {
      status: 'accepted',
      responseMessage: message,
      respondedAt: new Date().toISOString(),
    });
    await refreshData();
  };

  const rejectConnection = async (connectionId: string, message?: string) => {
    localStorageService.updateConnection(connectionId, {
      status: 'rejected',
      responseMessage: message,
      respondedAt: new Date().toISOString(),
    });
    await refreshData();
  };

  const cancelConnection = async (connectionId: string) => {
    localStorageService.updateConnection(connectionId, {
      status: 'cancelled',
    });
    await refreshData();
  };

  // Session methods
  const createSession = async (sessionData: Omit<LocalSession, 'id'>) => {
    const newSession: LocalSession = {
      ...sessionData,
      id: Date.now().toString(),
    };

    localStorageService.addSession(newSession);
    await refreshData();
  };

  const updateSessionStatus = async (sessionId: string, status: LocalSession['status']) => {
    localStorageService.updateSession(sessionId, { status });
    await refreshData();
  };

  const addSessionFeedback = async (sessionId: string, feedback: { rating: number; comment: string }) => {
    localStorageService.updateSession(sessionId, { feedback });
    await refreshData();
  };

  // Profile methods
  const updateProfile = async (updates: Partial<LocalProfile>) => {
    localStorageService.updateProfile(updates);
    await refreshData();
  };

  // Settings methods
  const updateSettings = async (updates: Partial<LocalSettings>) => {
    localStorageService.updateSettings(updates);
    await refreshData();
  };

  const contextValue: LocalDataContextType = {
    connections,
    sessions,
    profile,
    settings,
    isLoading,
    sendConnectionRequest,
    acceptConnection,
    rejectConnection,
    cancelConnection,
    createSession,
    updateSessionStatus,
    addSessionFeedback,
    updateProfile,
    updateSettings,
    refreshData,
  };

  return (
    <LocalDataContext.Provider value={contextValue}>
      {children}
    </LocalDataContext.Provider>
  );
};

export const useLocalData = (): LocalDataContextType => {
  const context = useContext(LocalDataContext);
  if (context === undefined) {
    throw new Error('useLocalData must be used within a LocalDataProvider');
  }
  return context;
};

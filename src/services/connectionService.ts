import { webSocketService } from './websocket';
import { config } from '../config/environment';

const API_BASE_URL = config.API_URL;

// Connection Types
export interface Connection {
  id: string;
  mentee: {
    _id: string;
    name: string;
    email: string;
    avatar: string;
    bio?: string;
    menteeProfile?: any;
  };
  mentor: {
    _id: string;
    name: string;
    email: string;
    avatar: string;
    bio?: string;
    mentorProfile?: any;
  };
  status: 'pending' | 'accepted' | 'rejected' | 'cancelled';
  requestMessage: string;
  responseMessage?: string;
  connectionType: 'mentorship' | 'consultation' | 'collaboration';
  duration: '1-month' | '3-months' | '6-months' | 'ongoing';
  goals: string[];
  preferredSchedule: {
    frequency: 'weekly' | 'bi-weekly' | 'monthly' | 'as-needed';
    duration: number;
    timezone: string;
  };
  requestedAt: string;
  respondedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ConnectionRequest {
  mentorId: string;
  requestMessage: string;
  connectionType?: 'mentorship' | 'consultation' | 'collaboration';
  duration?: '1-month' | '3-months' | '6-months' | 'ongoing';
  goals?: string[];
  preferredSchedule?: {
    frequency?: 'weekly' | 'bi-weekly' | 'monthly' | 'as-needed';
    duration?: number;
    timezone?: string;
  };
}

export interface ConnectionResponse {
  connectionId: string;
  responseMessage?: string;
}

interface ApiResponse<T = any> {
  status: 'success' | 'error';
  message: string;
  data?: T;
  errors?: any[];
}

class ConnectionService {
  private connections: Connection[] = [];
  private listeners: Array<(connections: Connection[]) => void> = [];
  private notificationListeners: Array<(notification: any) => void> = [];

  constructor() {
    this.setupWebSocketListeners();
  }

  private setupWebSocketListeners() {
    // Listen for real-time connection events
    webSocketService.on('new-connection-request', (data) => {
      console.log('📥 New connection request received:', data);
      this.handleNewConnectionRequest(data);
    });

    webSocketService.on('connection-accepted', (data) => {
      console.log('✅ Connection accepted:', data);
      this.handleConnectionStatusUpdate(data);
    });

    webSocketService.on('connection-rejected', (data) => {
      console.log('❌ Connection rejected:', data);
      this.handleConnectionStatusUpdate(data);
    });

    webSocketService.on('connection-cancelled', (data) => {
      console.log('🚫 Connection cancelled:', data);
      this.handleConnectionStatusUpdate(data);
    });
  }

  private handleNewConnectionRequest(data: any) {
    // Add new connection to the local list
    if (data.connection) {
      this.connections.unshift(data.connection);
      this.notifyListeners();
      
      // Notify UI about new request
      this.notifyNotificationListeners({
        type: 'new_connection_request',
        message: data.message || 'New connection request received',
        connection: data.connection,
        timestamp: new Date().toISOString()
      });
    }
  }

  private handleConnectionStatusUpdate(data: any) {
    // Update connection status in local list
    if (data.connection) {
      const index = this.connections.findIndex(c => c.id === data.connection.id);
      if (index !== -1) {
        this.connections[index] = data.connection;
        this.notifyListeners();
        
        // Notify UI about status update
        this.notifyNotificationListeners({
          type: data.type,
          message: data.message,
          connection: data.connection,
          timestamp: new Date().toISOString()
        });
      }
    }
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.connections]));
  }

  private notifyNotificationListeners(notification: any) {
    this.notificationListeners.forEach(listener => listener(notification));
  }

  private async makeRequest<T = any>(
    url: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const token = localStorage.getItem('auth_token');
    
    const defaultHeaders: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (token) {
      defaultHeaders.Authorization = `Bearer ${token}`;
    }

    const fullUrl = `${API_BASE_URL}${url}`;
    console.log('🌐 Making request to:', fullUrl);
    console.log('📝 Request options:', { ...options, headers: { ...defaultHeaders, ...options.headers } });

    try {
      const response = await fetch(fullUrl, {
        ...options,
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
      });

      console.log('📡 Response status:', response.status, response.statusText);

      let data;
      try {
        data = await response.json();
        console.log('📄 Response data:', data);
      } catch (parseError) {
        console.error('❌ Failed to parse response as JSON:', parseError);
        throw new Error(`Invalid response format from server (${response.status})`);
      }

      if (!response.ok) {
        console.error('❌ Request failed:', {
          status: response.status,
          statusText: response.statusText,
          data: data
        });
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error: any) {
      console.error('❌ Network error:', error);
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to server. Please check your internet connection.');
      }
      
      throw error;
    }
  }

  // Subscribe to connection updates
  subscribe(callback: (connections: Connection[]) => void) {
    this.listeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.listeners.indexOf(callback);
      if (index > -1) {
        this.listeners.splice(index, 1);
      }
    };
  }

  // Subscribe to notifications
  subscribeToNotifications(callback: (notification: any) => void) {
    this.notificationListeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      const index = this.notificationListeners.indexOf(callback);
      if (index > -1) {
        this.notificationListeners.splice(index, 1);
      }
    };
  }

  // Send connection request
  async sendConnectionRequest(request: ConnectionRequest): Promise<Connection> {
    // Check authentication first
    const authToken = localStorage.getItem('auth_token');
    if (!authToken) {
      throw new Error('Authentication required. Please log in to send connection requests.');
    }

    try {
      console.log('📤 Sending connection request:', request);
      console.log('🔗 API Base URL:', API_BASE_URL);
      console.log('🎫 Auth token exists:', !!authToken);
      
      // Test server connectivity first
      try {
        await fetch(`${API_BASE_URL.replace('/api', '')}/api/health`);
        console.log('✅ Server is reachable');
      } catch (connectError) {
        console.error('❌ Server connectivity test failed:', connectError);
        throw new Error('Unable to connect to server. Please ensure the backend server is running on port 5000.');
      }
      
      const response = await this.makeRequest<Connection>('/connections/send', {
        method: 'POST',
        body: JSON.stringify(request),
      });

      console.log('✅ Connection request response:', response);

      if (response.data) {
        // Add to local connections list if it's our own request
        this.connections.unshift(response.data);
        this.notifyListeners();
      }

      return response.data!;
    } catch (error: any) {
      console.error('❌ Failed to send connection request:', error);
      console.error('❌ Error details:', {
        message: error.message,
        status: error.status,
        response: error.response
      });
      
      // Provide more specific error messages
      if (error.message.includes('Network error') || error.message.includes('Unable to connect')) {
        throw new Error('Unable to connect to server. Please ensure the backend server is running on port 5000.');
      } else if (error.message.includes('404')) {
        throw new Error('Connection service not available. Please try again later.');
      } else if (error.message.includes('401') || error.message.includes('403')) {
        throw new Error('Authentication failed. Please log out and log back in.');
      } else if (error.message.includes('400')) {
        throw new Error('Invalid request. Please check your input and try again.');
      } else {
        throw new Error(error.message || 'Failed to send connection request. Please try again.');
      }
    }
  }

  // Get all connections (received and sent)
  async getConnections(): Promise<Connection[]> {
    try {
      console.log('📋 Fetching connections...');
      
      const response = await this.makeRequest<Connection[]>('/connections');
      
      if (response.data) {
        // Ensure each connection has properly structured mentor/mentee objects
        this.connections = response.data.map(conn => ({
          ...conn,
          mentor: conn.mentor || null,
          mentee: conn.mentee || null
        }));
        
        console.log('🔍 Processed connections:', this.connections.length);
        console.log('📋 Sample connection structure:', this.connections[0] || 'No connections');
        
        this.notifyListeners();
      }

      return this.connections;
    } catch (error) {
      console.error('❌ Failed to fetch connections:', error);
      throw error;
    }
  }

  // Accept connection request
  async acceptConnection(connectionId: string, responseMessage?: string): Promise<Connection> {
    try {
      console.log('✅ Accepting connection:', connectionId);
      
      const response = await this.makeRequest<Connection>(`/connections/${connectionId}/accept`, {
        method: 'PUT',
        body: JSON.stringify({ responseMessage }),
      });

      if (response.data) {
        // Update local connection
        const index = this.connections.findIndex(c => c.id === connectionId);
        if (index !== -1) {
          this.connections[index] = response.data;
          this.notifyListeners();
        }
      }

      return response.data!;
    } catch (error) {
      console.error('❌ Failed to accept connection:', error);
      throw error;
    }
  }

  // Reject connection request
  async rejectConnection(connectionId: string, responseMessage?: string): Promise<Connection> {
    try {
      console.log('❌ Rejecting connection:', connectionId);
      
      const response = await this.makeRequest<Connection>(`/connections/${connectionId}/reject`, {
        method: 'PUT',
        body: JSON.stringify({ responseMessage }),
      });

      if (response.data) {
        // Update local connection
        const index = this.connections.findIndex(c => c.id === connectionId);
        if (index !== -1) {
          this.connections[index] = response.data;
          this.notifyListeners();
        }
      }

      return response.data!;
    } catch (error) {
      console.error('❌ Failed to reject connection:', error);
      throw error;
    }
  }

  // Cancel connection request (for sent requests)
  async cancelConnection(connectionId: string): Promise<Connection> {
    try {
      console.log('🚫 Cancelling connection:', connectionId);
      
      const response = await this.makeRequest<Connection>(`/connections/${connectionId}/cancel`, {
        method: 'PUT',
      });

      if (response.data) {
        // Update local connection
        const index = this.connections.findIndex(c => c.id === connectionId);
        if (index !== -1) {
          this.connections[index] = response.data;
          this.notifyListeners();
        }
      }

      return response.data!;
    } catch (error) {
      console.error('❌ Failed to cancel connection:', error);
      throw error;
    }
  }

  // Get received connection requests (for mentors)
  getReceivedRequests(currentUserId: string): Connection[] {
    return this.connections.filter(
      conn => conn.mentor && conn.mentor._id === currentUserId
    );
  }

  // Get sent connection requests (for mentees)
  getSentRequests(currentUserId: string): Connection[] {
    return this.connections.filter(
      conn => conn.mentee && conn.mentee._id === currentUserId
    );
  }

  // Get accepted connections
  getAcceptedConnections(currentUserId: string): Connection[] {
    return this.connections.filter(
      conn => conn.status === 'accepted' && 
      ((conn.mentor && conn.mentor._id === currentUserId) || (conn.mentee && conn.mentee._id === currentUserId))
    );
  }

  // Get pending connections
  getPendingConnections(currentUserId: string): Connection[] {
    return this.connections.filter(
      conn => conn.status === 'pending' && 
      ((conn.mentor && conn.mentor._id === currentUserId) || (conn.mentee && conn.mentee._id === currentUserId))
    );
  }

  // Initialize with user ID for WebSocket room
  initialize(userId: string) {
    console.log('🔌 Initializing connection service for user:', userId);
    
    // Join user room for real-time updates
    webSocketService.emit('join-user-room', userId);
    
    // Load initial connections
    this.getConnections().catch(error => {
      console.error('Failed to load initial connections:', error);
    });
  }

  // Get current connections (cached)
  getCurrentConnections(): Connection[] {
    return [...this.connections];
  }

  // Check if connection exists between users
  hasConnectionWith(currentUserId: string, otherUserId: string): Connection | null {
    try {
      return this.connections.find(
        conn => {
          // Add null checks for mentor and mentee
          if (!conn) {
            console.warn('⚠️ Found undefined connection in connections array');
            return false;
          }
          
          const mentorId = conn.mentor?._id;
          const menteeId = conn.mentee?._id;
          
          return (
            (mentorId === currentUserId && menteeId === otherUserId) ||
            (menteeId === currentUserId && mentorId === otherUserId)
          );
        }
      ) || null;
    } catch (error) {
      console.error('❌ Error in hasConnectionWith:', error);
      console.error('🔍 Current connections:', this.connections);
      console.error('🔍 Searching for:', { currentUserId, otherUserId });
      return null;
    }
  }

  // Get connection statistics
  getConnectionStats(currentUserId: string) {
    const received = this.getReceivedRequests(currentUserId);
    const sent = this.getSentRequests(currentUserId);
    const accepted = this.getAcceptedConnections(currentUserId);
    const pending = this.getPendingConnections(currentUserId);

    return {
      total: this.connections.length,
      received: received.length,
      sent: sent.length,
      accepted: accepted.length,
      pending: pending.length,
      pendingReceived: received.filter(c => c.status === 'pending').length,
      pendingSent: sent.filter(c => c.status === 'pending').length,
    };
  }
}

// Create singleton instance
export const connectionService = new ConnectionService();

// Export types
export type { Connection, ConnectionRequest, ConnectionResponse };

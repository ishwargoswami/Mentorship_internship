import { io } from 'socket.io-client';
import type { Socket } from 'socket.io-client';

interface MessageData {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: 'text' | 'file' | 'image' | 'voice' | 'session';
  timestamp: string;
  fileInfo?: {
    name: string;
    size: number;
    type: string;
    url: string;
  };
  sessionInfo?: {
    title: string;
    scheduledAt: string;
    duration: number;
  };
  voiceInfo?: {
    duration: number;
    waveform?: number[];
  };
  readBy?: string[];
  deliveredTo?: string[];
}

interface TypingData {
  conversationId: string;
  userId: string;
  isTyping: boolean;
}

interface OnlineStatusData {
  userId: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
}

interface WebSocketEvents {
  // Message events
  'message:send': (data: Omit<MessageData, 'id' | 'timestamp'>) => void;
  'message:receive': (data: MessageData) => void;
  'message:read': (data: { messageId: string; userId: string }) => void;
  'message:delivered': (data: { messageId: string; userId: string }) => void;
  
  // Typing events
  'typing:start': (data: TypingData) => void;
  'typing:stop': (data: TypingData) => void;
  'typing:update': (data: TypingData) => void;
  
  // Online status events
  'user:online': (data: OnlineStatusData) => void;
  'user:offline': (data: OnlineStatusData) => void;
  'user:status': (data: OnlineStatusData) => void;
  
  // Connection events
  'connect': () => void;
  'disconnect': () => void;
  'reconnect': () => void;
  'error': (error: any) => void;
  
  // Conversation events
  'conversation:join': (conversationId: string) => void;
  'conversation:leave': (conversationId: string) => void;
  'conversation:update': (data: any) => void;
  
  // Connection request events
  'new-connection-request': (data: any) => void;
  'connection-accepted': (data: any) => void;
  'connection-rejected': (data: any) => void;
  'join-user-room': (userId: string) => void;
}

class WebSocketService {
  private socket: Socket | null = null;
  private currentUserId: string | null = null;
  private currentConversationId: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private messageQueue: Array<{ event: string; data: any }> = [];
  private typingTimeout: NodeJS.Timeout | null = null;

  constructor() {
    this.connect();
  }

  private connect() {
    try {
      const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:5000';
      
      this.socket = io(wsUrl, {
        transports: ['websocket', 'polling'],
        autoConnect: false,
        reconnection: true,
        reconnectionDelay: this.reconnectDelay,
        reconnectionAttempts: this.maxReconnectAttempts,
        timeout: 20000,
        auth: {
          token: localStorage.getItem('auth_token')
        }
      });

      this.setupEventListeners();
    } catch (error) {
      console.error('Failed to initialize WebSocket connection:', error);
      // Continue without WebSocket - the app will work in polling mode
    }
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.reconnectAttempts = 0;
      
      // Send queued messages
      while (this.messageQueue.length > 0) {
        const { event, data } = this.messageQueue.shift()!;
        this.socket!.emit(event, data);
      }
      
      // Rejoin current conversation if exists
      if (this.currentConversationId) {
        this.joinConversation(this.currentConversationId);
      }
    });

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
    });

    this.socket.on('reconnect', () => {
      console.log('WebSocket reconnected');
    });

    this.socket.on('connect_error', (error) => {
      console.error('WebSocket connection error:', error);
      this.reconnectAttempts++;
      
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        console.error('Max reconnection attempts reached');
      }
    });
  }

  public initialize(userId: string) {
    this.currentUserId = userId;
    
    if (!this.socket?.connected) {
      this.socket?.connect();
    }
    
    // Set user as online
    this.updateUserStatus('online');
  }

  public disconnect() {
    if (this.currentUserId) {
      this.updateUserStatus('offline');
    }
    
    if (this.currentConversationId) {
      this.leaveConversation(this.currentConversationId);
    }
    
    this.socket?.disconnect();
    this.currentUserId = null;
    this.currentConversationId = null;
  }

  public joinConversation(conversationId: string) {
    if (this.currentConversationId === conversationId) return;
    
    // Leave current conversation
    if (this.currentConversationId) {
      this.leaveConversation(this.currentConversationId);
    }
    
    this.currentConversationId = conversationId;
    this._emit('conversation:join', conversationId);
  }

  public leaveConversation(conversationId: string) {
    this._emit('conversation:leave', conversationId);
    if (this.currentConversationId === conversationId) {
      this.currentConversationId = null;
    }
  }

  public sendMessage(messageData: Omit<MessageData, 'id' | 'timestamp'>) {
    this._emit('message:send', messageData);
  }

  public markMessageAsRead(messageId: string) {
    if (!this.currentUserId) return;
    
    this._emit('message:read', {
      messageId,
      userId: this.currentUserId
    });
  }

  public startTyping(conversationId: string) {
    if (!this.currentUserId) return;
    
    this._emit('typing:start', {
      conversationId,
      userId: this.currentUserId,
      isTyping: true
    });

    // Clear existing timeout
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }

    // Stop typing after 3 seconds of inactivity
    this.typingTimeout = setTimeout(() => {
      this.stopTyping(conversationId);
    }, 3000);
  }

  public stopTyping(conversationId: string) {
    if (!this.currentUserId) return;
    
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
      this.typingTimeout = null;
    }
    
    this._emit('typing:stop', {
      conversationId,
      userId: this.currentUserId,
      isTyping: false
    });
  }

  public updateUserStatus(status: 'online' | 'offline' | 'away') {
    if (!this.currentUserId) return;
    
    this._emit('user:status', {
      userId: this.currentUserId,
      status,
      lastSeen: status === 'offline' ? new Date().toISOString() : undefined
    });
  }

  public on<K extends keyof WebSocketEvents>(event: K, callback: WebSocketEvents[K]) {
    if (!this.socket) return;
    
    this.socket.on(event as string, callback);
  }

  public off<K extends keyof WebSocketEvents>(event: K, callback?: WebSocketEvents[K]) {
    if (!this.socket) return;
    
    this.socket.off(event as string, callback);
  }

  public emit(event: string, data?: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      // Queue message for when connection is restored
      this.messageQueue.push({ event, data });
    }
  }

  private _emit(event: string, data: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      // Queue message for when connection is restored
      this.messageQueue.push({ event, data });
    }
  }

  public isConnected(): boolean {
    return this.socket?.connected || false;
  }

  public getConnectionStatus(): 'connected' | 'disconnected' | 'connecting' | 'reconnecting' {
    if (!this.socket) return 'disconnected';
    
    if (this.socket.connected) return 'connected';
    if (this.socket.connecting) return 'connecting';
    if (this.reconnectAttempts > 0) return 'reconnecting';
    
    return 'disconnected';
  }

  // File upload with progress
  public uploadFile(
    file: File, 
    conversationId: string,
    onProgress?: (progress: number) => void
  ): Promise<{ url: string; fileInfo: any }> {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('conversationId', conversationId);
      
      const xhr = new XMLHttpRequest();
      
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable && onProgress) {
          const progress = (e.loaded / e.total) * 100;
          onProgress(progress);
        }
      });
      
      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response.data);
          } catch (error) {
            reject(new Error('Failed to parse response'));
          }
        } else {
          reject(new Error(`Upload failed with status ${xhr.status}`));
        }
      });
      
      xhr.addEventListener('error', () => {
        reject(new Error('Upload failed'));
      });
      
      const token = localStorage.getItem('auth_token');
      xhr.open('POST', `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/messages/upload`);
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }
      
      xhr.send(formData);
    });
  }

  // Voice recording utilities
  public async startVoiceRecording(): Promise<MediaRecorder> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
      };
      
      return mediaRecorder;
    } catch (error) {
      throw new Error('Failed to access microphone');
    }
  }

  public async processVoiceRecording(
    mediaRecorder: MediaRecorder,
    conversationId: string
  ): Promise<{ url: string; duration: number; waveform: number[] }> {
    return new Promise((resolve, reject) => {
      const chunks: Blob[] = [];
      
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };
      
      mediaRecorder.onstop = async () => {
        try {
          const blob = new Blob(chunks, { type: 'audio/webm' });
          const duration = await this.getAudioDuration(blob);
          const waveform = await this.generateWaveform(blob);
          
          // Upload voice message
          const file = new File([blob], `voice_${Date.now()}.webm`, { type: 'audio/webm' });
          const uploadResult = await this.uploadFile(file, conversationId);
          
          resolve({
            url: uploadResult.url,
            duration,
            waveform
          });
        } catch (error) {
          reject(error);
        }
      };
      
      mediaRecorder.stop();
    });
  }

  private getAudioDuration(blob: Blob): Promise<number> {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.onloadedmetadata = () => {
        resolve(Math.round(audio.duration));
      };
      audio.src = URL.createObjectURL(blob);
    });
  }

  private async generateWaveform(blob: Blob): Promise<number[]> {
    try {
      const audioContext = new AudioContext();
      const arrayBuffer = await blob.arrayBuffer();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
      
      const channelData = audioBuffer.getChannelData(0);
      const samples = 50; // Number of waveform bars
      const blockSize = Math.floor(channelData.length / samples);
      const waveform: number[] = [];
      
      for (let i = 0; i < samples; i++) {
        let sum = 0;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(channelData[i * blockSize + j]);
        }
        waveform.push(sum / blockSize);
      }
      
      // Normalize to 0-1 range
      const max = Math.max(...waveform);
      return waveform.map(val => val / max);
    } catch (error) {
      console.error('Failed to generate waveform:', error);
      return Array(50).fill(0.5); // Fallback waveform
    }
  }
}

// Create singleton instance
export const webSocketService = new WebSocketService();

// Export types
export type { MessageData, TypingData, OnlineStatusData, WebSocketEvents };

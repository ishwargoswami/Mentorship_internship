// Test utility to verify backend connection
import { config } from '../config/environment';

export const testBackendConnection = async (): Promise<{ success: boolean; message: string }> => {
  try {
    console.log('🧪 Testing backend connection...');
    console.log('🔗 API URL:', config.API_URL);
    
    const response = await fetch(`${config.API_URL.replace('/api', '')}/api/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('✅ Backend connection successful:', data);
    
    return {
      success: true,
      message: `Backend server is running (${data.message})`
    };
  } catch (error: any) {
    console.error('❌ Backend connection failed:', error);
    
    return {
      success: false,
      message: `Backend connection failed: ${error.message}`
    };
  }
};

// Test authentication endpoint
export const testAuthConnection = async (): Promise<{ success: boolean; message: string }> => {
  try {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return {
        success: false,
        message: 'No authentication token found. Please log in.'
      };
    }
    
    const response = await fetch(`${config.API_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('✅ Authentication check successful:', data);
    
    return {
      success: true,
      message: `Authenticated as ${data.data?.name || 'user'}`
    };
  } catch (error: any) {
    console.error('❌ Authentication check failed:', error);
    
    return {
      success: false,
      message: `Authentication failed: ${error.message}`
    };
  }
};

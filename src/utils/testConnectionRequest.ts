// Test utility to verify connection request functionality
import { config } from '../config/environment';

export const testConnectionRequest = async (mentorId: string): Promise<{ success: boolean; message: string; details?: any }> => {
  try {
    console.log('🧪 Testing connection request...');
    
    // Check if user is authenticated
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return {
        success: false,
        message: 'No authentication token found. Please log in.'
      };
    }
    
    console.log('🔑 Token found, length:', token.length);
    
    // Test request data
    const requestData = {
      mentorId: mentorId,
      requestMessage: 'Test connection request message',
      connectionType: 'mentorship',
      duration: 'ongoing',
      goals: ['Test goal'],
      preferredSchedule: {
        frequency: 'weekly',
        duration: 60,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      }
    };
    
    console.log('📤 Sending test request:', requestData);
    
    // Make the request
    const response = await fetch(`${config.API_URL}/connections/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(requestData)
    });
    
    console.log('📡 Response status:', response.status, response.statusText);
    
    let responseData;
    try {
      responseData = await response.json();
      console.log('📄 Response data:', responseData);
    } catch (parseError) {
      console.error('❌ Failed to parse response as JSON:', parseError);
      return {
        success: false,
        message: `Invalid response format from server (${response.status})`,
        details: { status: response.status, statusText: response.statusText }
      };
    }
    
    if (!response.ok) {
      return {
        success: false,
        message: responseData.message || `HTTP error! status: ${response.status}`,
        details: responseData
      };
    }
    
    return {
      success: true,
      message: 'Connection request sent successfully',
      details: responseData
    };
    
  } catch (error: any) {
    console.error('❌ Connection request test failed:', error);
    
    return {
      success: false,
      message: `Network error: ${error.message}`,
      details: error
    };
  }
};

// Test if mentor exists
export const testMentorExists = async (mentorId: string): Promise<{ success: boolean; message: string; details?: any }> => {
  try {
    console.log('👤 Testing if mentor exists:', mentorId);
    
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return {
        success: false,
        message: 'No authentication token found.'
      };
    }
    
    const response = await fetch(`${config.API_URL}/users/${mentorId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('📡 Mentor check response:', response.status, response.statusText);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        message: `Mentor not found or not accessible (${response.status})`,
        details: errorData
      };
    }
    
    const userData = await response.json();
    console.log('👤 Mentor data:', userData);
    
    return {
      success: true,
      message: `Mentor found: ${userData.data?.name || 'Unknown'}`,
      details: userData
    };
    
  } catch (error: any) {
    console.error('❌ Mentor check failed:', error);
    
    return {
      success: false,
      message: `Error checking mentor: ${error.message}`,
      details: error
    };
  }
};

// Test user role and permissions
export const testUserRole = async (): Promise<{ success: boolean; message: string; details?: any }> => {
  try {
    console.log('🔍 Testing user role and permissions...');
    
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return {
        success: false,
        message: 'No authentication token found.'
      };
    }
    
    const response = await fetch(`${config.API_URL}/auth/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('📡 User role check response:', response.status, response.statusText);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        success: false,
        message: `Authentication failed (${response.status})`,
        details: errorData
      };
    }
    
    const userData = await response.json();
    console.log('👤 User data:', userData);
    
    const user = userData.data;
    if (!user) {
      return {
        success: false,
        message: 'No user data returned',
        details: userData
      };
    }
    
    return {
      success: true,
      message: `User: ${user.name} (${user.role})`,
      details: userData
    };
    
  } catch (error: any) {
    console.error('❌ User role check failed:', error);
    
    return {
      success: false,
      message: `Error checking user role: ${error.message}`,
      details: error
    };
  }
};

// Test and switch user role if needed
export const testAndSwitchRole = async (targetRole: 'mentor' | 'mentee'): Promise<{ success: boolean; message: string; details?: any }> => {
  try {
    console.log('🔄 Testing and switching role to:', targetRole);
    
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return {
        success: false,
        message: 'No authentication token found.'
      };
    }
    
    // First check current role
    const roleCheckResponse = await fetch(`${config.API_URL}/role-management/check`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    
    if (!roleCheckResponse.ok) {
      const errorData = await roleCheckResponse.json().catch(() => ({}));
      return {
        success: false,
        message: `Role check failed (${roleCheckResponse.status})`,
        details: errorData
      };
    }
    
    const roleData = await roleCheckResponse.json();
    console.log('👤 Current role data:', roleData);
    
    const currentRole = roleData.data?.role;
    if (currentRole === targetRole) {
      return {
        success: true,
        message: `User is already a ${targetRole}`,
        details: roleData
      };
    }
    
    // Switch role
    const switchResponse = await fetch(`${config.API_URL}/role-management/switch`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ newRole: targetRole })
    });
    
    console.log('📡 Role switch response:', switchResponse.status, switchResponse.statusText);
    
    if (!switchResponse.ok) {
      const errorData = await switchResponse.json().catch(() => ({}));
      return {
        success: false,
        message: `Role switch failed (${switchResponse.status}): ${errorData.message || 'Unknown error'}`,
        details: errorData
      };
    }
    
    const switchData = await switchResponse.json();
    console.log('🔄 Role switched:', switchData);
    
    return {
      success: true,
      message: `Role successfully switched to ${targetRole}`,
      details: switchData
    };
    
  } catch (error: any) {
    console.error('❌ Role switch failed:', error);
    
    return {
      success: false,
      message: `Error switching role: ${error.message}`,
      details: error
    };
  }
};

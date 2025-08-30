// Environment configuration
export const config = {
  API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  WS_URL: import.meta.env.VITE_WS_URL || 'ws://localhost:5000',
  isDevelopment: import.meta.env.DEV,
  isProduction: import.meta.env.PROD,
};

// Debug logging in development
if (config.isDevelopment) {
  console.log('🔧 Environment Configuration:');
  console.log('   - API URL:', config.API_URL);
  console.log('   - WebSocket URL:', config.WS_URL);
  console.log('   - Environment:', config.isDevelopment ? 'development' : 'production');
}

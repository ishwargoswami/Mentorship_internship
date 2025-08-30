import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
    include: ['three', 'three-globe', '@react-three/fiber', '@react-three/drei'],
  },
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify(
      process.env.VITE_API_URL || 'http://localhost:5000/api'
    ),
  },
  build: {
    // Increase memory allocation for build
    rollupOptions: {
      output: {
        manualChunks: {
          // Split Three.js into separate chunk to reduce memory pressure
          'three-vendor': ['three', 'three-globe'],
          'react-three': ['@react-three/fiber', '@react-three/drei'],
        },
      },
    },
    // Reduce memory usage during build
    minify: 'esbuild',
    // Increase chunk size warning threshold
    chunkSizeWarningLimit: 1000,
  },
  server: {
    // Optimize dev server
    fs: {
      allow: ['..'],
    },
  },
});

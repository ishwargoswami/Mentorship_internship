import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LocalDataProvider } from './contexts/LocalDataContext';
import { LandingPage } from './pages/LandingPage';
import { MentorListingPage } from './pages/MentorListingPage';

import { MentorDashboard } from './pages/MentorDashboard';
import { MenteeDashboard } from './pages/MenteeDashboard';
import { ProfilePage } from './pages/ProfilePage';
import { MessagingPage } from './pages/MessagingPage';
import { MentorProfilePage } from './pages/MentorProfilePage';
import { ConferencePage } from './pages/ConferencePage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { CalendarPage } from './pages/CalendarPage';
import { LearningPathsPage } from './pages/LearningPathsPage';
import { CoursesPage } from './pages/CoursesPage';
import { GoalsPage } from './pages/GoalsPage';
import { SettingsPage } from './pages/SettingsPage';
import VideoCallPage from './pages/VideoCallPage';

import { EnhancedNotifications } from './components/features/EnhancedNotifications';
import { MessageNotifications } from './components/messaging/MessageNotifications';

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode; requiredRole?: 'mentor' | 'mentee' }> = ({ 
  children, 
  requiredRole 
}) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-neutral-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    // Redirect to appropriate dashboard based on role
    const redirectPath = user.role === 'mentor' ? '/mentor-dashboard' : '/mentee-dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return <>{children}</>;
};

// Dashboard Redirect Component
const DashboardRedirect: React.FC = () => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/" replace />;
  }

  const redirectPath = user.role === 'mentor' ? '/mentor-dashboard' : '/mentee-dashboard';
  return <Navigate to={redirectPath} replace />;
};

function AppContent() {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/mentors" element={<MentorListingPage />} />
        <Route path="/mentors/:mentorId" element={<MentorProfilePage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        
        {/* Dashboard Routes */}
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route 
          path="/mentor-dashboard" 
          element={
            <ProtectedRoute requiredRole="mentor">
              <MentorDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/mentee-dashboard" 
          element={
            <ProtectedRoute requiredRole="mentee">
              <MenteeDashboard />
            </ProtectedRoute>
          } 
        />
        

        
        {/* Protected Routes */}
        <Route 
          path="/profile/:id" 
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/messages" 
          element={
            <ProtectedRoute>
              <MessagingPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/conference/:sessionId" 
          element={
            <ProtectedRoute>
              <ConferencePage />
            </ProtectedRoute>
          } 
        />
        
        {/* Additional Protected Routes */}
        <Route 
          path="/calendar" 
          element={
            <ProtectedRoute>
              <CalendarPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/learning-paths" 
          element={
            <ProtectedRoute>
              <LearningPathsPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/courses" 
          element={
            <ProtectedRoute>
              <CoursesPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/goals" 
          element={
            <ProtectedRoute>
              <GoalsPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/settings" 
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/video-call/:sessionId" 
          element={
            <ProtectedRoute>
              <VideoCallPage />
            </ProtectedRoute>
          } 
        />
        
        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      
      {/* Global Components */}
      {/* <EnhancedNotifications position="top-right" /> */}
      <MessageNotifications position="bottom-right" />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <LocalDataProvider>
        <Router>
          <AppContent />
        </Router>
      </LocalDataProvider>
    </AuthProvider>
  );
}

export default App;
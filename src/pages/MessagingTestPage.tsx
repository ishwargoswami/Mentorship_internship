import React from 'react';
import { EnhancedNavbar } from '../components/layout/EnhancedNavbar';
import { MessagingTest } from '../components/debug/MessagingTest';

export const MessagingTestPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <EnhancedNavbar />
      
      <div className="pt-16 py-8">
        <MessagingTest />
      </div>
    </div>
  );
};

import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { EnhancedNavbar } from '../components/layout/EnhancedNavbar';
import { RealTimeMessaging } from '../components/messaging/RealTimeMessaging';

export const MessagingPage = () => {
  const [searchParams] = useSearchParams();
  const conversationId = searchParams.get('conversation');
  const mentorId = searchParams.get('mentor');
  const menteeId = searchParams.get('mentee');
  
  // Determine which user to start conversation with
  const selectedUserId = mentorId || menteeId;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      <EnhancedNavbar />
      
      <div className="pt-16 h-screen">
        <RealTimeMessaging 
          selectedConversationId={conversationId || undefined}
          selectedUserId={selectedUserId || undefined}
        />
      </div>
    </div>
  );
};
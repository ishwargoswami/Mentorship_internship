import React from 'react';
import { useParams } from 'react-router-dom';
import VideoCall from '../components/video/VideoCall';

const VideoCallPage: React.FC = () => {
  const { sessionId } = useParams<{ sessionId: string }>();

  if (!sessionId) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-center">
          <h2 className="text-2xl font-bold mb-4">Invalid Session</h2>
          <p>No session ID provided</p>
        </div>
      </div>
    );
  }

  return <VideoCall sessionId={sessionId} />;
};

export default VideoCallPage;

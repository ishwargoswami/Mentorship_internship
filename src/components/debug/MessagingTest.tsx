import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, RefreshCw, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { webSocketService } from '../../services/websocket';
import { useAuth } from '../../contexts/AuthContext';

interface TestResult {
  test: string;
  status: 'pending' | 'success' | 'error';
  message: string;
  timestamp: string;
}

export const MessagingTest: React.FC = () => {
  const { user } = useAuth();
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [testRecipientId, setTestRecipientId] = useState('');

  const addTestResult = (test: string, status: 'success' | 'error', message: string) => {
    setTestResults(prev => [...prev, {
      test,
      status,
      message,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const runMessagingTests = async () => {
    if (!user || !testRecipientId) {
      addTestResult('Pre-check', 'error', 'User not authenticated or recipient ID missing');
      return;
    }

    setIsRunning(true);
    setTestResults([]);

    try {
      // Test 1: Server connectivity
      addTestResult('Server Health', 'pending', 'Checking server connection...');
      try {
        const healthResponse = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/health`.replace('/api/api', '/api'));
        if (healthResponse.ok) {
          addTestResult('Server Health', 'success', 'Backend server is accessible');
        } else {
          throw new Error(`Server responded with ${healthResponse.status}`);
        }
      } catch (error: any) {
        addTestResult('Server Health', 'error', `Server connection failed: ${error.message}`);
        setIsRunning(false);
        return;
      }

      // Test 2: WebSocket connectivity
      addTestResult('WebSocket Connection', 'pending', 'Testing WebSocket connection...');
      try {
        if (webSocketService.isConnected()) {
          addTestResult('WebSocket Connection', 'success', 'WebSocket is connected');
        } else {
          addTestResult('WebSocket Connection', 'error', 'WebSocket is not connected');
        }
      } catch (error: any) {
        addTestResult('WebSocket Connection', 'error', `WebSocket error: ${error.message}`);
      }

      // Test 3: Get conversations
      addTestResult('Get Conversations', 'pending', 'Fetching conversations...');
      try {
        const conversationsResponse = await api.getConversations();
        if (conversationsResponse.status === 'success') {
          addTestResult('Get Conversations', 'success', `Found ${conversationsResponse.data?.conversations?.length || 0} conversations`);
        } else {
          throw new Error(conversationsResponse.message);
        }
      } catch (error: any) {
        addTestResult('Get Conversations', 'error', `Failed to get conversations: ${error.message}`);
      }

      // Test 4: Create conversation
      addTestResult('Create Conversation', 'pending', 'Creating conversation...');
      try {
        const createResponse = await api.createConversation(testRecipientId);
        if (createResponse.status === 'success') {
          addTestResult('Create Conversation', 'success', `Created conversation: ${createResponse.data?.conversation._id}`);
          
          // Test 5: Send message
          const conversationId = createResponse.data?.conversation._id;
          if (conversationId) {
            addTestResult('Send Message', 'pending', 'Sending test message...');
            try {
              const messageResponse = await api.sendMessage({
                conversationId,
                content: `Test message from ${user.name} at ${new Date().toLocaleTimeString()}`,
                type: 'text'
              });
              
              if (messageResponse.status === 'success') {
                addTestResult('Send Message', 'success', 'Message sent successfully');
                
                // Test 6: Get conversation messages
                addTestResult('Get Messages', 'pending', 'Fetching conversation messages...');
                try {
                  const messagesResponse = await api.getConversation(conversationId);
                  if (messagesResponse.status === 'success') {
                    addTestResult('Get Messages', 'success', `Found ${messagesResponse.data?.messages?.length || 0} messages`);
                  } else {
                    throw new Error(messagesResponse.message);
                  }
                } catch (error: any) {
                  addTestResult('Get Messages', 'error', `Failed to get messages: ${error.message}`);
                }
              } else {
                throw new Error(messageResponse.message);
              }
            } catch (error: any) {
              addTestResult('Send Message', 'error', `Failed to send message: ${error.message}`);
            }
          }
        } else {
          throw new Error(createResponse.message);
        }
      } catch (error: any) {
        addTestResult('Create Conversation', 'error', `Failed to create conversation: ${error.message}`);
      }

      // Test 7: WebSocket message sending
      addTestResult('WebSocket Message', 'pending', 'Testing WebSocket message...');
      try {
        webSocketService.sendMessage({
          conversationId: `conv_${testRecipientId}`,
          senderId: user._id,
          receiverId: testRecipientId,
          content: 'Test WebSocket message',
          type: 'text'
        });
        addTestResult('WebSocket Message', 'success', 'WebSocket message sent');
      } catch (error: any) {
        addTestResult('WebSocket Message', 'error', `WebSocket message failed: ${error.message}`);
      }

    } catch (error: any) {
      addTestResult('General Error', 'error', `Unexpected error: ${error.message}`);
    } finally {
      setIsRunning(false);
    }
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'pending':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'success':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'error':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      case 'pending':
        return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg">
        <div className="p-6 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MessageSquare className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Messaging System Test
              </h2>
            </div>
            <div className="flex items-center space-x-3">
              <input
                type="text"
                placeholder="Test Recipient ID"
                value={testRecipientId}
                onChange={(e) => setTestRecipientId(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={runMessagingTests}
                disabled={isRunning || !testRecipientId.trim()}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isRunning ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{isRunning ? 'Running Tests...' : 'Run Tests'}</span>
              </motion.button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Test Results */}
          <div className="space-y-4">
            {testResults.length === 0 ? (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <MessageSquare className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No tests run yet. Enter a recipient ID and click "Run Tests" to begin.</p>
              </div>
            ) : (
              testResults.map((result, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-lg border ${getStatusColor(result.status)}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(result.status)}
                      <div>
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {result.test}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-300">
                          {result.message}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {result.timestamp}
                    </span>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Summary */}
          {testResults.length > 0 && (
            <div className="mt-6 p-4 bg-gray-50 dark:bg-slate-700 rounded-lg">
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">Test Summary</h3>
              <div className="flex items-center space-x-6 text-sm">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-gray-600 dark:text-gray-300">
                    Passed: {testResults.filter(r => r.status === 'success').length}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <XCircle className="w-4 h-4 text-red-600" />
                  <span className="text-gray-600 dark:text-gray-300">
                    Failed: {testResults.filter(r => r.status === 'error').length}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-yellow-600" />
                  <span className="text-gray-600 dark:text-gray-300">
                    Pending: {testResults.filter(r => r.status === 'pending').length}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

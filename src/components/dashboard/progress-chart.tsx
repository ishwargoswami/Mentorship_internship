import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Calendar, Target, CheckCircle } from 'lucide-react';

const ProgressChart = () => {
  const weeklyProgress = [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 1.8 },
    { day: 'Wed', hours: 3.2 },
    { day: 'Thu', hours: 2.1 },
    { day: 'Fri', hours: 4.0 },
    { day: 'Sat', hours: 1.5 },
    { day: 'Sun', hours: 2.8 }
  ];

  const maxHours = Math.max(...weeklyProgress.map(d => d.hours));

  return (
    <div className="space-y-6">
      {/* Chart */}
      <div className="bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-neutral-900 dark:text-white">Weekly Learning Progress</h3>
            <p className="text-neutral-600 dark:text-neutral-400 text-sm">Hours spent in mentorship sessions</p>
          </div>
          <div className="flex items-center space-x-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm">
            <TrendingUp size={14} />
            <span>+15% this week</span>
          </div>
        </div>

        <div className="flex items-end space-x-3 h-48">
          {weeklyProgress.map((data, index) => (
            <div key={data.day} className="flex-1 flex flex-col items-center">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${(data.hours / maxHours) * 100}%` }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="w-full bg-gradient-to-t from-blue-500 to-purple-500 rounded-t-lg relative min-h-[20px] mb-2"
              >
                <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-xs font-medium text-neutral-700 dark:text-neutral-300">
                  {data.hours}h
                </div>
              </motion.div>
              <span className="text-xs text-neutral-500 font-medium">{data.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Goals Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
              <Target size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 dark:text-white">Monthly Goals</h3>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm">3 of 5 completed</p>
            </div>
          </div>
          
          <div className="space-y-3">
            {[
              { goal: 'Complete System Design course', completed: true },
              { goal: 'Practice 5 coding interviews', completed: true },
              { goal: 'Build portfolio project', completed: true },
              { goal: 'Network with 3 professionals', completed: false },
              { goal: 'Attend 2 industry events', completed: false }
            ].map((item, index) => (
              <div key={index} className="flex items-center space-x-3">
                <CheckCircle 
                  size={16} 
                  className={item.completed ? 'text-green-500' : 'text-neutral-300 dark:text-neutral-600'} 
                />
                <span className={`text-sm ${item.completed ? 'text-neutral-900 dark:text-white line-through' : 'text-neutral-600 dark:text-neutral-400'}`}>
                  {item.goal}
                </span>
              </div>
            ))}
          </div>
          
          <div className="mt-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center justify-between text-sm">
              <span className="text-neutral-600 dark:text-neutral-400">Progress</span>
              <span className="font-medium text-neutral-900 dark:text-white">60%</span>
            </div>
            <div className="w-full bg-neutral-200 dark:bg-neutral-700 rounded-full h-2 mt-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '60%' }}
                transition={{ duration: 1, delay: 0.5 }}
                className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full"
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-neutral-900 rounded-2xl p-6 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Calendar size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-neutral-900 dark:text-white">Upcoming Sessions</h3>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm">Next 7 days</p>
            </div>
          </div>
          
          <div className="space-y-4">
            {[
              { date: 'Today', time: '2:00 PM', mentor: 'Dr. Michael Torres', topic: 'Code Review' },
              { date: 'Tomorrow', time: '3:00 PM', mentor: 'Sarah Kim', topic: 'Product Strategy' },
              { date: 'Friday', time: '11:00 AM', mentor: 'Alex Rivera', topic: 'ML Algorithms' }
            ].map((session, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                className="p-3 bg-neutral-50 dark:bg-neutral-800 rounded-lg cursor-pointer transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-medium text-neutral-900 dark:text-white text-sm">{session.topic}</p>
                    <p className="text-neutral-600 dark:text-neutral-400 text-xs">{session.mentor}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-blue-600 dark:text-blue-400 text-xs font-medium">{session.date}</p>
                    <p className="text-neutral-500 text-xs">{session.time}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full mt-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200"
          >
            Schedule New Session
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default ProgressChart;

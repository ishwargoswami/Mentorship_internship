import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';

export const GlobeFallback = () => {
  const [connections, setConnections] = useState<{ id: number; x: number; y: number; delay: number }[]>([]);

  useEffect(() => {
    // Generate random connection points
    const newConnections = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 2,
    }));
    setConnections(newConnections);
  }, []);

  return (
    <div className="relative h-[500px] w-full bg-gradient-to-br from-indigo-950 via-purple-950 to-pink-950 rounded-2xl overflow-hidden">
      {/* Globe Background */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
          className="w-80 h-80 border-2 border-blue-400/30 rounded-full"
        >
          {/* Longitude lines */}
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className="absolute top-0 left-1/2 w-px h-full bg-blue-400/20 origin-bottom"
              style={{ transform: `translateX(-50%) rotate(${i * 22.5}deg)` }}
            />
          ))}
          
          {/* Latitude lines */}
          {Array.from({ length: 5 }, (_, i) => (
            <div
              key={i}
              className="absolute left-1/2 border border-blue-400/20 rounded-full"
              style={{
                width: `${100 - i * 20}%`,
                height: `${100 - i * 20}%`,
                top: `${i * 10}%`,
                transform: 'translateX(-50%)',
              }}
            />
          ))}
        </motion.div>
      </div>

      {/* Connection Points */}
      {connections.map((connection) => (
        <motion.div
          key={connection.id}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ 
            scale: [0, 1, 0.8, 1],
            opacity: [0, 1, 0.7, 1]
          }}
          transition={{
            duration: 2,
            delay: connection.delay,
            repeat: Infinity,
            repeatDelay: 3,
          }}
          className="absolute w-3 h-3 bg-blue-400 rounded-full shadow-lg"
          style={{
            left: `${connection.x}%`,
            top: `${connection.y}%`,
            boxShadow: '0 0 20px rgba(59, 130, 246, 0.8)',
          }}
        >
          <motion.div
            animate={{ scale: [1, 2, 1] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: connection.delay,
            }}
            className="absolute inset-0 bg-blue-400/30 rounded-full"
          />
        </motion.div>
      ))}

      {/* Animated Connection Lines */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        {connections.slice(0, 6).map((start, i) => {
          const end = connections[(i + 1) % connections.length];
          return (
            <motion.line
              key={`line-${i}`}
              x1={`${start.x}%`}
              y1={`${start.y}%`}
              x2={`${end.x}%`}
              y2={`${end.y}%`}
              stroke="rgba(59, 130, 246, 0.4)"
              strokeWidth="1"
              strokeDasharray="5,5"
              initial={{ strokeDashoffset: 20 }}
              animate={{ strokeDashoffset: -20 }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear",
                delay: i * 0.5,
              }}
            />
          );
        })}
      </svg>

      {/* Overlay Stats */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top Stats */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="absolute top-6 left-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4"
        >
          <div className="text-white">
            <div className="text-2xl font-bold">150+</div>
            <div className="text-sm opacity-80">Countries Connected</div>
          </div>
        </motion.div>

        {/* Right Stats */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.2 }}
          className="absolute top-6 right-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4"
        >
          <div className="text-white">
            <div className="text-2xl font-bold">24/7</div>
            <div className="text-sm opacity-80">Global Coverage</div>
          </div>
        </motion.div>

        {/* Bottom Left Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4 }}
          className="absolute bottom-6 left-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4"
        >
          <div className="text-white">
            <div className="text-2xl font-bold">1M+</div>
            <div className="text-sm opacity-80">Global Connections</div>
          </div>
        </motion.div>

        {/* Bottom Right Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6 }}
          className="absolute bottom-6 right-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4"
        >
          <div className="text-white">
            <div className="text-2xl font-bold">Real-time</div>
            <div className="text-sm opacity-80">Mentorship Network</div>
          </div>
        </motion.div>

        {/* Center Floating Label */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 2 }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-full text-lg font-semibold shadow-2xl"
        >
          Global Mentorship Network
        </motion.div>
      </div>
    </div>
  );
};

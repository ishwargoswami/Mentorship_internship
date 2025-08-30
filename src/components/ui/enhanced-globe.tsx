import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface ConnectionPoint {
  id: number;
  x: number;
  y: number;
  delay: number;
  size: number;
  intensity: number;
}

interface ArcConnection {
  start: ConnectionPoint;
  end: ConnectionPoint;
  color: string;
  delay: number;
}

export const EnhancedGlobe = () => {
  const [connections, setConnections] = useState<ConnectionPoint[]>([]);
  const [arcs, setArcs] = useState<ArcConnection[]>([]);
  const globeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Generate connection points that match the image layout
    const newConnections: ConnectionPoint[] = [
      // North America - West Coast (San Francisco area)
      { id: 1, x: 25, y: 35, delay: 0, size: 14, intensity: 1.2 },
      // North America - East Coast (New York area) 
      { id: 2, x: 32, y: 38, delay: 0.5, size: 12, intensity: 1.1 },
      // Europe (London/Paris area)
      { id: 3, x: 52, y: 32, delay: 1, size: 16, intensity: 1.3 },
      // Asia - East (Tokyo/Japan area)
      { id: 4, x: 78, y: 35, delay: 1.5, size: 11, intensity: 1.0 },
      // Asia - South (India/Singapore area)
      { id: 5, x: 70, y: 45, delay: 2, size: 10, intensity: 0.9 },
      // Australia
      { id: 6, x: 85, y: 62, delay: 2.5, size: 9, intensity: 0.8 },
      // Africa - North (Cairo area)
      { id: 7, x: 55, y: 48, delay: 3, size: 8, intensity: 0.7 },
      // South America (São Paulo area)
      { id: 8, x: 38, y: 65, delay: 3.5, size: 7, intensity: 0.7 },
      // Russia/Northern Asia
      { id: 9, x: 68, y: 28, delay: 4, size: 8, intensity: 0.8 },
    ];

    // Generate arcing connections between points
    const newArcs: ArcConnection[] = [
      { start: newConnections[0], end: newConnections[2], color: 'rgba(34, 211, 238, 0.9)', delay: 0 },
      { start: newConnections[1], end: newConnections[3], color: 'rgba(59, 130, 246, 0.8)', delay: 0.8 },
      { start: newConnections[2], end: newConnections[4], color: 'rgba(34, 211, 238, 0.7)', delay: 1.2 },
      { start: newConnections[0], end: newConnections[5], color: 'rgba(99, 102, 241, 0.6)', delay: 1.8 },
      { start: newConnections[3], end: newConnections[1], color: 'rgba(34, 211, 238, 0.8)', delay: 2.2 },
      { start: newConnections[2], end: newConnections[6], color: 'rgba(59, 130, 246, 0.7)', delay: 2.8 },
    ];

    setConnections(newConnections);
    setArcs(newArcs);
  }, []);

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Main Globe Container */}
      <div className="relative w-96 h-96">
        {/* Globe Base with Enhanced Styling */}
        <motion.div
          ref={globeRef}
          animate={{ rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full overflow-hidden"
          style={{
            background: `
              radial-gradient(circle at 35% 25%, rgba(29, 78, 216, 0.95) 0%, rgba(30, 58, 138, 0.9) 35%, rgba(23, 37, 84, 0.95) 70%, rgba(15, 23, 42, 1) 100%),
              linear-gradient(45deg, rgba(29, 78, 216, 0.1), rgba(59, 130, 246, 0.05))
            `,
            boxShadow: `
              inset 0 0 80px rgba(29, 78, 216, 0.6),
              inset -30px -30px 60px rgba(15, 23, 42, 0.8),
              0 0 120px rgba(59, 130, 246, 0.4),
              0 0 200px rgba(29, 78, 216, 0.3),
              0 0 300px rgba(37, 99, 235, 0.2)
            `,
            border: '1px solid rgba(59, 130, 246, 0.3)'
          }}
        >
          {/* Enhanced Dotted Pattern for Continents */}
          <div 
            className="absolute inset-0 rounded-full"
            style={{
              backgroundImage: `
                radial-gradient(circle at 1.5px 1.5px, rgba(255, 255, 255, 0.9) 1px, transparent 1px),
                radial-gradient(circle at 8px 8px, rgba(34, 211, 238, 0.7) 1px, transparent 1px),
                radial-gradient(circle at 12px 4px, rgba(255, 255, 255, 0.5) 1px, transparent 1px),
                radial-gradient(circle at 4px 12px, rgba(59, 130, 246, 0.6) 1px, transparent 1px),
                radial-gradient(circle at 16px 16px, rgba(255, 255, 255, 0.3) 1px, transparent 1px)
              `,
              backgroundSize: '12px 12px, 24px 24px, 18px 18px, 20px 20px, 32px 32px',
              backgroundPosition: '0 0, 6px 6px, 3px 9px, 9px 3px, 12px 12px',
              opacity: 0.8
            }}
          />
          
          {/* Continental Outlines - Simplified Geographic Lines */}
          <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 384 384">
            {/* Meridian lines */}
            {Array.from({ length: 16 }, (_, i) => (
              <ellipse
                key={`meridian-${i}`}
                cx="192"
                cy="192"
                rx={Math.cos((i * Math.PI) / 16) * 180}
                ry="180"
                fill="none"
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="1"
                transform={`rotate(${i * 11.25} 192 192)`}
              />
            ))}
            
            {/* Parallel lines */}
            {Array.from({ length: 10 }, (_, i) => {
              const radius = 180 - (i * 20);
              return radius > 0 ? (
                <circle
                  key={`parallel-${i}`}
                  cx="192"
                  cy="192"
                  r={radius}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.15)"
                  strokeWidth="0.8"
                />
              ) : null;
            })}
          </svg>

          {/* Enhanced 3D Highlight Effect */}
          <div 
            className="absolute inset-0 rounded-full"
            style={{
              background: `
                radial-gradient(ellipse 60% 40% at 30% 20%, rgba(255, 255, 255, 0.3) 0%, transparent 50%),
                linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, transparent 30%)
              `,
            }}
          />
        </motion.div>

        {/* Enhanced Connection Points */}
        {connections.map((connection) => (
          <motion.div
            key={connection.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ 
              scale: [0, 1.6, 1.2, 1],
              opacity: [0, 1, 0.95, 1]
            }}
            transition={{
              duration: 3,
              delay: connection.delay,
              repeat: Infinity,
              repeatDelay: 5,
            }}
            className="absolute z-10"
            style={{
              left: `${connection.x}%`,
              top: `${connection.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            {/* Main connection point with enhanced glow */}
            <div 
              className="relative rounded-full"
              style={{
                width: `${connection.size}px`,
                height: `${connection.size}px`,
                background: `
                  radial-gradient(circle at 25% 25%, rgba(255, 255, 255, 1), rgba(34, 211, 238, 0.9))
                `,
                boxShadow: `
                  0 0 ${connection.size * 4}px rgba(34, 211, 238, ${connection.intensity}),
                  0 0 ${connection.size * 8}px rgba(34, 211, 238, ${connection.intensity * 0.7}),
                  0 0 ${connection.size * 12}px rgba(59, 130, 246, ${connection.intensity * 0.5}),
                  inset 0 0 ${connection.size * 0.3}px rgba(255, 255, 255, 0.9)
                `,
              }}
            >
              {/* Multiple pulsing rings for enhanced effect */}
              <motion.div
                animate={{ scale: [1, 4, 1], opacity: [0.9, 0, 0.9] }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  delay: connection.delay,
                }}
                className="absolute inset-0 border-2 border-cyan-300 rounded-full"
                style={{
                  transform: 'translate(-75%, -75%)',
                  width: '350%',
                  height: '350%',
                }}
              />
              <motion.div
                animate={{ scale: [1, 3, 1], opacity: [1, 0, 1] }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  delay: connection.delay + 0.5,
                }}
                className="absolute inset-0 border border-cyan-400 rounded-full"
                style={{
                  transform: 'translate(-50%, -50%)',
                  width: '250%',
                  height: '250%',
                }}
              />
              <motion.div
                animate={{ scale: [1, 2, 1], opacity: [1, 0.3, 1] }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  delay: connection.delay + 1,
                }}
                className="absolute inset-0 border border-blue-400 rounded-full"
                style={{
                  transform: 'translate(-25%, -25%)',
                  width: '175%',
                  height: '175%',
                }}
              />
            </div>
          </motion.div>
        ))}

        {/* Enhanced Connection Arcs */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-5">
          {arcs.map((arc, i) => {
            const startX = (arc.start.x / 100) * 384;
            const startY = (arc.start.y / 100) * 384;
            const endX = (arc.end.x / 100) * 384;
            const endY = (arc.end.y / 100) * 384;
            
            // Calculate control points for a more natural arc
            const distance = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2 - (distance * 0.3);
            
            // Create secondary control point for more complex curve
            const ctrlX1 = startX + (midX - startX) * 0.5;
            const ctrlY1 = startY + (midY - startY) * 0.8;
            const ctrlX2 = endX + (midX - endX) * 0.5;
            const ctrlY2 = endY + (midY - endY) * 0.8;
            
            return (
              <motion.path
                key={`arc-${i}`}
                d={`M ${startX} ${startY} C ${ctrlX1} ${ctrlY1}, ${ctrlX2} ${ctrlY2}, ${endX} ${endY}`}
                stroke={`url(#arcGradient-${i})`}
                strokeWidth="3"
                fill="none"
                strokeDasharray="8,12"
                initial={{ strokeDashoffset: 100 }}
                animate={{ strokeDashoffset: -100 }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "linear",
                  delay: arc.delay,
                }}
                style={{
                  filter: `drop-shadow(0 0 6px ${arc.color})`
                }}
              />
            );
          })}
          
          {/* Enhanced gradient definitions */}
          <defs>
            {arcs.map((arc, i) => (
              <linearGradient key={`gradient-${i}`} id={`arcGradient-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="rgba(34, 211, 238, 0.1)" />
                <stop offset="20%" stopColor={arc.color} />
                <stop offset="50%" stopColor="rgba(255, 255, 255, 0.9)" />
                <stop offset="80%" stopColor={arc.color} />
                <stop offset="100%" stopColor="rgba(34, 211, 238, 0.1)" />
              </linearGradient>
            ))}
          </defs>
        </svg>

        {/* Enhanced Atmospheric Glow with Multiple Layers */}
        <div 
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.2) 0%, rgba(29, 78, 216, 0.1) 40%, transparent 70%)',
            filter: 'blur(30px)',
            transform: 'scale(1.5)',
          }}
        />
        <div 
          className="absolute inset-0 rounded-full pointer-events-none"
          style={{
            background: 'radial-gradient(circle at center, rgba(34, 211, 238, 0.15) 0%, rgba(59, 130, 246, 0.08) 50%, transparent 80%)',
            filter: 'blur(20px)',
            transform: 'scale(1.3)',
          }}
        />
      </div>
    </div>
  );
};

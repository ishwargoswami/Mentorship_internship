import React, { Suspense, useState, lazy } from 'react';
import { motion } from 'framer-motion';
import { GlobeFallback } from './globe-fallback';

// Lazy load the enhanced globe to reduce initial bundle size
const EnhancedGlobe = lazy(() => import('./enhanced-globe').then(module => ({ default: module.EnhancedGlobe })));

export const GlobeSection = () => {
  const [use3DGlobe, setUse3DGlobe] = useState(true);
  const [globeError, setGlobeError] = useState(false);
  
  return (
    <section className="py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            Connect Globally,
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent"> Grow Locally</span>
          </h2>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Our mentorship network spans across 150+ countries, connecting ambitious learners with world-class mentors in real-time. Experience the power of global knowledge sharing.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          {/* Main Globe Container */}
          <div className="rounded-3xl overflow-hidden shadow-2xl border border-slate-700">
            {use3DGlobe && !globeError ? (
              <Suspense fallback={
                <div className="h-[500px] bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 flex items-center justify-center text-white">
                  <div className="text-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
                    />
                    <div className="text-xl font-semibold mb-2">Loading 3D Globe...</div>
                    <div className="text-sm opacity-70">Connecting mentors worldwide</div>
                    <button
                      onClick={() => setUse3DGlobe(false)}
                      className="mt-4 text-blue-400 hover:text-blue-300 underline text-sm transition-colors"
                    >
                      Use 2D version instead
                    </button>
                  </div>
                </div>
              }>
                <ErrorBoundary onError={() => setGlobeError(true)}>
                  <EnhancedGlobe />
                </ErrorBoundary>
              </Suspense>
            ) : (
              <div className="relative">
                <GlobeFallback />
                {globeError && (
                  <div className="absolute top-4 right-4 bg-yellow-500/90 text-yellow-900 px-3 py-2 rounded-lg text-sm font-medium">
                    Using 2D Globe (3D version unavailable)
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Network Stats Around Globe */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="absolute -top-8 -left-8 bg-slate-800/80 backdrop-blur-md border border-slate-600 rounded-2xl p-6 shadow-xl"
          >
            <div className="text-center">
              <div className="text-3xl font-bold text-cyan-400">150+</div>
              <div className="text-sm text-slate-300">Countries</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 1.7 }}
            className="absolute -top-8 -right-8 bg-slate-800/80 backdrop-blur-md border border-slate-600 rounded-2xl p-6 shadow-xl"
          >
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400">24/7</div>
              <div className="text-sm text-slate-300">Available</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 1.9 }}
            className="absolute -bottom-8 -left-8 bg-slate-800/80 backdrop-blur-md border border-slate-600 rounded-2xl p-6 shadow-xl"
          >
            <div className="text-center">
              <div className="text-3xl font-bold text-emerald-400">1M+</div>
              <div className="text-sm text-slate-300">Connections</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 2.1 }}
            className="absolute -bottom-8 -right-8 bg-slate-800/80 backdrop-blur-md border border-slate-600 rounded-2xl p-6 shadow-xl"
          >
            <div className="text-center">
              <div className="text-3xl font-bold text-indigo-400">Real-time</div>
              <div className="text-sm text-slate-300">Matching</div>
            </div>
          </motion.div>
        </motion.div>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 2.5 }}
          className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[
            {
              title: "Instant Connections",
              description: "Connect with mentors in your timezone or across the globe instantly",
              icon: "⚡"
            },
            {
              title: "Cultural Exchange",
              description: "Learn from diverse perspectives and global best practices",
              icon: "🌍"
            },
            {
              title: "Language Support", 
              description: "Communicate in 50+ languages with our translation features",
              icon: "🗣️"
            }
          ].map((feature, index) => (
            <motion.div
              key={index}
              whileHover={{ y: -5 }}
              className="text-center p-6 bg-slate-800/60 backdrop-blur-sm rounded-2xl border border-slate-600 shadow-lg"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-300">{feature.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

// Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode; onError: () => void },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; onError: () => void }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return <GlobeFallback />;
    }

    return this.props.children;
  }
}

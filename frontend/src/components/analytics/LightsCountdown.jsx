import React, { useEffect, useState } from 'react';
import { useRaceStore } from '../../store/useRaceStore';
import { motion, AnimatePresence } from 'framer-motion';

const LightsCountdown = () => {
  const { raceState, lightsCount } = useRaceStore();
  const [showGo, setShowGo] = useState(false);

  useEffect(() => {
    if (raceState === 'RACING') {
        setShowGo(true);
        const timer = setTimeout(() => setShowGo(false), 2000);
        return () => clearTimeout(timer);
    }
  }, [raceState]);

  if (raceState !== 'STARTING' && !showGo) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-zinc-900/90 p-12 rounded-3xl border border-white/10 shadow-2xl flex flex-col items-center gap-12">
        <div className="flex gap-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex flex-col gap-2">
                {/* Each light unit has 2 red LEDs */}
                <div className="w-16 h-40 bg-zinc-800 rounded-xl border border-white/5 p-2 flex flex-col gap-2 justify-between">
                    <div className={`flex-1 rounded-lg transition-all duration-300 ${
                        i <= lightsCount && !showGo ? 'bg-red-600 shadow-[0_0_30px_rgba(220,38,38,0.8)]' : 'bg-zinc-900'
                    }`} />
                    <div className={`flex-1 rounded-lg transition-all duration-300 ${
                        i <= lightsCount && !showGo ? 'bg-red-600 shadow-[0_0_30px_rgba(220,38,38,0.8)]' : 'bg-zinc-900'
                    }`} />
                </div>
            </div>
          ))}
        </div>

        <AnimatePresence>
          {showGo && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1.5, opacity: 1 }}
              exit={{ scale: 2, opacity: 0 }}
              className="text-6xl font-black italic text-green-500 uppercase tracking-tighter"
            >
              Lights Out!
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-white/20 font-black uppercase tracking-[0.5em] text-xs">
            {showGo ? "Away we go" : "Prepare for Start"}
        </div>
      </div>
    </div>
  );
};

export default LightsCountdown;


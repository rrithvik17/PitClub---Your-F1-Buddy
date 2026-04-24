import React from 'react';
import { useRaceStore } from '../../store/useRaceStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, TrendingUp } from 'lucide-react';

const GridOverlay = () => {
  const { raceState, telemetry, drivers, sendCmd } = useRaceStore();

  if (raceState !== 'WAITING') return null;

  return (
    <div className="absolute inset-0 z-[60] bg-zinc-950 flex flex-col items-center p-12 overflow-y-auto">
        {/* Header Grid Background */}
        <div className="absolute top-0 left-0 w-full h-1/2 bg-f1-red/10 mask-gradient-to-b opacity-20 pointer-events-none" />
        
        <div className="flex flex-col items-center gap-2 mb-16 relative">
            <span className="text-[10px] font-black text-f1-red uppercase tracking-[0.5em]">Starting Lineup</span>
            <h1 className="text-4xl font-black italic tracking-tighter uppercase text-white/90">2024 Belgian Grand Prix</h1>
            <div className="flex items-center gap-4 mt-6">
                <button 
                   onClick={() => sendCmd({ type: 'start' })}
                   className="px-10 py-5 bg-f1-red hover:bg-red-700 text-white rounded-xl flex items-center gap-3 transition-all transform hover:scale-105 group"
                >
                    <Play className="fill-current group-hover:animate-pulse" size={24} />
                    <span className="text-xl font-black italic uppercase">Initiate Race Sequence</span>
                </button>
            </div>
        </div>

        {/* The Grid Pods */}
        <div className="w-full max-w-6xl grid grid-cols-2 gap-8 relative">
            {telemetry.map((d, index) => {
                const driverInfo = drivers[d.id] || {};
                return (
                    <motion.div
                        key={d.id}
                        initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center gap-6 p-6 bg-white/[0.03] border border-white/5 rounded-2xl hover:bg-white/[0.05] transition-colors"
                    >
                        <div className="text-5xl font-black italic text-white/20 w-16">{index + 1}</div>
                        <div className="w-1.5 h-16 rounded-full" style={{ backgroundColor: driverInfo.color || '#fff' }} />
                        <div className="flex-1">
                            <div className="text-xs font-bold text-white/40 uppercase tracking-widest leading-none mb-1">{driverInfo.team}</div>
                            <div className="text-2xl font-black italic uppercase leading-none">{driverInfo.full_name}</div>
                        </div>
                        <div className="text-3xl font-black text-white/10 uppercase italic">{d.id}</div>
                    </motion.div>
                );
            })}
        </div>
        
        <div className="mt-20 text-white/20 text-[10px] font-bold uppercase tracking-widest flex items-center gap-4">
            <div className="w-12 h-px bg-white/10" />
            Awaiting Race Control Signal
            <div className="w-12 h-px bg-white/10" />
        </div>
    </div>
  );
};

export default GridOverlay;


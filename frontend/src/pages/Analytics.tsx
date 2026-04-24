import React, { useEffect } from 'react';
import { useRaceStore } from '../store/useRaceStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Terminal, Database, Play, Activity, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import ControlBar from '../components/analytics/ControlBar';
import Leaderboard from '../components/analytics/Leaderboard';
import TrackMap from '../components/analytics/canvas/TrackMap';
import TelemetryPanel from '../components/analytics/TelemetryPanel';
import EventFeed from '../components/analytics/EventFeed';
import RadioPanel from '../components/analytics/RadioPanel';
import NewsPanel from '../components/analytics/NewsPanel';
import RaceSelector from '../components/analytics/RaceSelector';
import GridOverlay from '../components/analytics/GridOverlay';
import LightsCountdown from '../components/analytics/LightsCountdown';
import BattleAlert from '../components/analytics/BattleAlert';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

const Analytics = () => {
  const { 
    connect,
    currentMode,
    lap,
    totalLaps,
    isLoading,
    loadingStatus
  } = useRaceStore() as any;

  useEffect(() => {
    connect();
  }, [connect]);

  return (
    <div className="fixed inset-0 top-[64px] flex flex-col bg-pitclub-dark text-white font-sans overflow-hidden select-none z-10 transition-all duration-500 scanline">
      {/* 🏁 TOP COMMAND BAR */}
      <header className="h-16 flex items-center justify-between px-6 bg-white/[0.01] border-b border-white/5 shrink-0 z-20">
        <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <Terminal className="w-4 h-4 text-pitclub-red" />
              <RaceSelector />
            </div>
            <div className="h-6 w-px bg-white/10" />
            <div className="flex flex-col">
                <span className="text-[8px] font-black text-pitclub-red uppercase tracking-widest italic">Simulation Node</span>
                <span className="text-xs font-black uppercase text-white/90">Active Reconstruction</span>
            </div>
        </div>

        <div className="flex items-center gap-10">
            <div className="flex flex-col items-center">
                <span className="text-[8px] font-black text-white/20 uppercase tracking-widest">Comp. Progress</span>
                <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-black italic text-pitclub-red tabular-nums">{lap}</span>
                    <span className="text-[10px] font-bold text-white/10">/ {totalLaps} LAPS</span>
                </div>
            </div>
            
            <div className={cn(
                "px-4 py-1.5 rounded-pc-sm flex items-center gap-3 border transition-all duration-300",
                currentMode === 'live' 
                  ? "bg-pitclub-red/10 border-pitclub-red/50 shadow-neon-red" 
                  : "bg-white/5 border-white/10"
            )}>
                <div className={cn(
                  "w-1.5 h-1.5 rounded-full bg-white",
                  currentMode === 'live' && "animate-pulse"
                )} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">
                    {currentMode === 'live' ? 'Live Reconstruction' : 'Neural Replay'}
                </span>
            </div>
        </div>
      </header>

      {/* 📊 ANALYTICS GRID */}
      <main className="flex-1 flex overflow-hidden p-6 gap-6 relative">
        <div className="flex-1 flex gap-6 min-w-0">
            {/* Left: Global Rank */}
            <div className="w-[400px] shrink-0 flex flex-col gap-6">
                <div className="flex items-center gap-2 mb-1">
                  <Activity className="w-3 h-3 text-pitclub-red" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-pitclub-text-muted">Real-time Rank Matrix</span>
                </div>
                <Leaderboard />
            </div>

            {/* Center: Neural Visualization */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
                <div className="flex-1 min-h-0 relative">
                    <TrackMap />
                    <GridOverlay />
                </div>
                <div className="h-[280px] flex gap-6 shrink-0">
                    <div className="flex-1"><RadioPanel /></div>
                    <div className="w-[340px]"><NewsPanel /></div>
                </div>
            </div>

            {/* Right: Telemetry Hub */}
            <div className="w-[380px] shrink-0 flex flex-col gap-6">
                <div className="h-1/2 overflow-hidden flex flex-col gap-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Database className="w-3 h-3 text-pitclub-red" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-pitclub-text-muted">Deep Telemetry Node</span>
                  </div>
                  <TelemetryPanel />
                </div>
                <div className="h-1/2 overflow-hidden flex flex-col gap-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Terminal className="w-3 h-3 text-pitclub-red" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-pitclub-text-muted">Intelligence Feed</span>
                  </div>
                  <EventFeed />
                </div>
            </div>
        </div>

        {/* 🎭 LAYERED UI */}
        <LightsCountdown />
        <BattleAlert />

        {/* 🌀 NEURAL LOADING OVERLAY */}
        <AnimatePresence>
          {isLoading && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[100] bg-[#0a0a0a]/90 backdrop-blur-md flex flex-col items-center justify-center gap-8"
            >
              <div className="relative">
                <div className="w-32 h-32 rounded-full border-t-2 border-pitclub-red animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Activity className="w-10 h-10 text-pitclub-red animate-pulse" />
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <span className="text-xl font-black italic text-white uppercase tracking-tighter animate-pulse">
                  {loadingStatus || 'Reconstructing Reality...'}
                </span>
                <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">
                  Initializing Deep Telemetry Node
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      
      {/* 🕹️ CONTROL INTERFACE */}
      <footer className="shrink-0">
        <ControlBar />
        <div className="h-8 bg-black/60 border-t border-white/5 flex items-center overflow-hidden">
            <div className="flex whitespace-nowrap animate-marquee px-6 gap-12 items-center">
                <div className="flex gap-12 items-center">
                    <p className="text-[9px] font-black text-pitclub-text-muted uppercase italic tracking-widest">
                       "This is not a replay. This is a reconstruction of reality."
                    </p>
                    <span className="text-[9px] font-black text-pitclub-red uppercase tracking-widest flex items-center gap-2">
                       <Zap className="w-3 h-3 fill-pitclub-red" /> FASTEST LAP: VER (1:43.119)
                    </span>
                    <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-2 italic">
                       // STRATEGY ALERT: PER BOX FOR HARD C3 //
                    </span>
                    <span className="text-[9px] font-bold text-yellow-500 uppercase tracking-widest flex items-center gap-2">
                       ⚠️ SECTOR 2 YELLOW: LOCAL DEBRIS
                    </span>
                </div>
                <div className="flex gap-12 items-center">
                    <p className="text-[9px] font-black text-pitclub-text-muted uppercase italic tracking-widest">
                       "This is not a replay. This is a reconstruction of reality."
                    </p>
                    <span className="text-[9px] font-black text-pitclub-red uppercase tracking-widest flex items-center gap-2">
                       <Zap className="w-3 h-3 fill-pitclub-red" /> FASTEST LAP: VER (1:43.119)
                    </span>
                    <span className="text-[9px] font-bold text-white/30 uppercase tracking-widest flex items-center gap-2 italic">
                       // STRATEGY ALERT: PER BOX FOR HARD C3 //
                    </span>
                </div>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default Analytics;

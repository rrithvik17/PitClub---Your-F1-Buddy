import React from 'react';
import { useRaceStore } from '../store/useRaceStore';
import { Play, Pause, RotateCcw, FastForward, Rewind, Info, Activity, RefreshCcw, Zap } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const ControlBar = () => {
    const { 
        playbackSpeed, 
        currentMode, 
        sendCmd,
        isConnected,
        raceState,
        timestamp
    } = useRaceStore();

    const handleModeSwitch = (mode) => {
        sendCmd({ type: 'set_mode', mode });
    };

    const handleSpeedChange = (speed) => {
        sendCmd({ type: 'set_speed', speed });
        useRaceStore.setState({ playbackSpeed: speed });
    };

    const formatTime = (seconds) => {
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = Math.floor(seconds % 60);
        return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
    };

    return (
        <div className="flex items-center justify-between px-8 py-4 bg-f1-dark/95 backdrop-blur-xl border-t border-white/5 shadow-2xl relative z-40">
            {/* 🚦 MODE & SYNC */}
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/5">
                    <button 
                        onClick={() => handleModeSwitch('live')}
                        className={cn(
                            "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                            currentMode === 'live' ? "bg-f1-red text-white shadow-[0_0_15px_rgba(224,0,0,0.4)]" : "text-white/40 hover:text-white"
                        )}
                    >
                        <Activity size={12} className={cn(currentMode === 'live' && "animate-pulse")} />
                        Live
                    </button>
                    <button 
                        onClick={() => handleModeSwitch('replay')}
                        className={cn(
                            "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                            currentMode === 'replay' ? "bg-white/10 text-white shadow-lg" : "text-white/40 hover:text-white"
                        )}
                    >
                        <RefreshCcw size={12} />
                        Replay
                    </button>
                </div>

                <div className="flex items-center gap-4 border-l border-white/10 pl-6">
                    <div className="flex flex-col">
                        <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] leading-none mb-1">Stream Status</span>
                        <div className="flex items-center gap-2">
                            <div className={cn("w-1.5 h-1.5 rounded-full", isConnected ? "bg-green-500 shadow-[0_0_8px_#22c55e]" : "bg-red-500 animate-pulse")} />
                            <span className="text-[10px] font-black uppercase text-white/80">{isConnected ? 'Synchronized' : 'Offline'}</span>
                        </div>
                    </div>
                    {currentMode === 'replay' && (
                        <button 
                            onClick={() => handleModeSwitch('live')}
                            className="flex items-center gap-2 px-3 py-1.5 bg-f1-red/10 border border-f1-red/20 rounded text-f1-red hover:bg-f1-red hover:text-white transition-all group"
                        >
                            <Zap size={10} className="fill-current" />
                            <span className="text-[9px] font-black uppercase">Go Live</span>
                        </button>
                    )}
                </div>
            </div>

            {/* 🎮 REPLAY CONTROLS */}
            <div className={cn(
                "flex-1 flex justify-center items-center gap-12 transition-all duration-700",
                currentMode === 'replay' ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
            )}>
                <div className="flex items-center gap-6">
                    <button className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:bg-white/10 hover:text-white transition-all">
                        <Pause size={18} fill="currentColor" />
                    </button>
                    
                    <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-end">
                             <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">Seek Timeline</span>
                             <span className="text-[10px] font-bold text-white/60 tabular-nums">{formatTime(timestamp)}</span>
                        </div>
                        <div className="w-96 h-1.5 bg-white/5 rounded-full relative group cursor-pointer overflow-hidden border border-white/5">
                            <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-f1-red/40 to-f1-red rounded-full" style={{ width: '45%' }} />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-1 p-1 bg-white/5 rounded-lg border border-white/5">
                    {[1, 2, 5].map((speed) => (
                        <button
                            key={speed}
                            onClick={() => handleSpeedChange(speed)}
                            className={cn(
                                "px-4 py-1.5 rounded text-[10px] font-black transition-all",
                                playbackSpeed === speed ? "bg-white/10 text-white shadow-inner" : "text-white/20 hover:text-white/40"
                            )}
                        >
                            {speed}X
                        </button>
                    ))}
                </div>
            </div>

            {/* 🕰️ CURRENT SYSTEM TIME */}
            <div className="flex items-center gap-6">
                <div className="flex flex-col items-end">
                    <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em] leading-none mb-1">Race State</span>
                    <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                        raceState === 'RACING' ? "text-green-500 bg-green-500/10" : "text-yellow-500 bg-yellow-500/10"
                    )}>
                        {raceState}
                    </span>
                </div>
                <div className="h-8 w-px bg-white/10" />
                <div className="flex flex-col items-end">
                    <span className="text-xl font-black italic text-white/90 tabular-nums tracking-tighter leading-none">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
                    </span>
                    <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] mt-1">Local Time</span>
                </div>
            </div>
        </div>
    );
};

export default ControlBar;

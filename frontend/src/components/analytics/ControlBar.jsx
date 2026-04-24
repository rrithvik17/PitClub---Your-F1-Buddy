import React from 'react';
import { useRaceStore } from '../../store/useRaceStore';
import { Play, Pause, RotateCcw, Activity, RefreshCcw, Zap } from 'lucide-react';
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

    // Derived states
    const isRacing = raceState === 'RACING';
    const isStarting = raceState === 'STARTING';
    const isWaiting = raceState === 'WAITING';
    const isPaused = raceState === 'PAUSED';

    return (
        <div className="flex items-center justify-between px-8 py-4 bg-[#0a0a0a]/95 backdrop-blur-xl border-t border-white/5 shadow-2xl relative z-40">
            {/* 🚦 MODE & SYNC */}
            <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/5">
                    <button 
                        onClick={() => handleModeSwitch('live')}
                        className={cn(
                            "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2",
                             currentMode === 'live' ? "bg-[#E10600] text-white shadow-[0_0_15px_rgba(225,6,0,0.5)]" : "text-white/40 hover:text-white"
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
                        <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em] mb-0.5">Stream Sync</span>
                        <div className="flex items-center gap-2">
                            <div className={cn("w-1.5 h-1.5 rounded-full", isConnected ? "bg-green-500 shadow-[0_0_8px_#22c55e]" : "bg-red-500 animate-pulse")} />
                            <span className="text-[10px] font-black uppercase text-white/80">{isConnected ? 'ONLINE' : 'OFFLINE'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 🎮 REPLAY CONTROLS */}
            <div className={cn(
                "flex-1 flex justify-center items-center gap-10 transition-all duration-700",
                currentMode === 'replay' ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
            )}>
                <div className="flex items-center gap-6">
                    {/* Reset Button */}
                    <button 
                        onClick={() => sendCmd({ type: 'seek', offset: 0 })}
                        className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:bg-white/10 hover:text-white transition-all border border-white/5"
                        title="Restart Race"
                    >
                        <RotateCcw size={18} />
                    </button>

                    {/* Play/Pause Button */}
                    <button 
                        onClick={() => sendCmd({ type: isRacing || isStarting ? 'pause' : 'resume' })}
                        className="w-14 h-14 rounded-full bg-[#E10600] flex items-center justify-center text-white shadow-[0_0_25px_rgba(225,6,0,0.4)] hover:scale-105 active:scale-95 transition-all border-4 border-black/20"
                    >
                        {isRacing || isStarting ? (
                            <Pause size={28} fill="currentColor" />
                        ) : (
                            <Play size={28} className="ml-1" fill="currentColor" />
                        )}
                    </button>
                    
                    {/* Timeline */}
                    <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-end">
                             <span className="text-[9px] font-black text-white/20 uppercase tracking-widest italic">Neural Reconstruction Timeline</span>
                             <span className="text-[10px] font-bold text-white/60 tabular-nums">{formatTime(timestamp)}</span>
                        </div>
                        <div className="w-[400px] h-1.5 bg-white/5 rounded-full relative group cursor-pointer overflow-hidden border border-white/5">
                            <div 
                                className="absolute inset-y-0 left-0 bg-[#E10600] shadow-[0_0_10px_rgba(225,6,0,0.5)] transition-all duration-500" 
                                style={{ width: `${Math.min(100, (timestamp / 5400) * 100)}%` }} 
                            />
                        </div>
                    </div>
                </div>

                {/* Speed Controls */}
                <div className="flex items-center gap-1 p-1 bg-white/5 rounded-lg border border-white/5">
                    {[1, 2, 5, 10].map((speed) => (
                        <button
                            key={speed}
                            onClick={() => handleSpeedChange(speed)}
                            className={cn(
                                "px-3 py-1.5 rounded text-[10px] font-black transition-all",
                                playbackSpeed === speed ? "bg-white/10 text-white shadow-inner" : "text-white/20 hover:text-white/40"
                            )}
                        >
                            {speed}X
                        </button>
                    ))}
                </div>
            </div>

            {/* 🕰️ CURRENT STATE */}
            <div className="flex items-center gap-6">
                <div className="flex flex-col items-end">
                    <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] mb-1">Race Phase</span>
                    <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-md border italic",
                        isRacing ? "text-green-500 bg-green-500/10 border-green-500/20" : 
                        isStarting ? "text-[#E10600] bg-[#E10600]/10 border-[#E10600]/20 animate-pulse" :
                        "text-yellow-500 bg-yellow-500/10 border-yellow-500/20"
                    )}>
                        {raceState}
                    </span>
                </div>
                <div className="h-10 w-px bg-white/10" />
                <div className="flex flex-col items-end">
                    <span className="text-2xl font-black italic text-white/90 tabular-nums tracking-tighter leading-none">
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
                    </span>
                    <span className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] mt-1">Telemetry Sync Time</span>
                </div>
            </div>
        </div>
    );
};

export default ControlBar;

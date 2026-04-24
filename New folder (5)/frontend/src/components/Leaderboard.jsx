import React, { useRef, useEffect } from 'react';
import { useRaceStore } from '../store/useRaceStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'framer-motion';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const Leaderboard = () => {
    const { telemetry, drivers, focusedDriverId, setFocusedDriver, lap, totalLaps } = useRaceStore();
    const prevPositions = useRef({});

    // Sort telemetry by position for correct display
    const sortedTelemetry = [...telemetry].sort((a, b) => a.position - b.position);

    useEffect(() => {
        const nextPositions = {};
        telemetry.forEach(car => { nextPositions[car.id] = car.position; });
        prevPositions.current = nextPositions;
    }, [telemetry]);

    return (
        <div className="flex flex-col h-full bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden shadow-2xl relative">
            <div className="px-6 py-5 bg-white/[0.02] border-b border-white/10 flex justify-between items-center shrink-0">
                <div className="flex flex-col">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-f1-red leading-none mb-1">Live Classification</h2>
                    <h1 className="text-sm font-black italic uppercase text-white/90">Spa-Francorchamps</h1>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-f1-red/10 rounded border border-f1-red/20 shadow-[0_0_15px_rgba(224,0,0,0.1)]">
                    <div className="w-1.5 h-1.5 rounded-full bg-f1-red animate-pulse" />
                    <span className="text-[10px] font-black text-f1-red uppercase tracking-widest">Live</span>
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar bg-black/20">
                <div className="grid grid-cols-[45px_1fr_90px_60px] gap-2 px-6 py-4 text-[9px] text-white/20 uppercase font-black tracking-[0.2em] border-b border-white/5 sticky top-0 bg-[#0a0a0a]/95 backdrop-blur-md z-20">
                    <span>Pos</span>
                    <span>Driver</span>
                    <span className="text-right">Interval</span>
                    <span className="text-right">Delta</span>
                </div>
                
                <div className="relative px-2 py-4">
                    <AnimatePresence initial={false}>
                        {sortedTelemetry.map((car, idx) => {
                            const driver = drivers[car.id];
                            const isFocus = car.id === focusedDriverId;
                            const teamColor = driver?.color ? `#${driver.color}` : '#FFF';
                            
                            const lastPos = prevPositions.current[car.id];
                            const gained = lastPos !== undefined && car.position < lastPos;
                            const lost = lastPos !== undefined && car.position > lastPos;
                            
                            // Mocking intervals for visual fidelity if not fully calculated in backend
                            // In v3 engine, this will come from processor.py
                            const interval = idx === 0 ? "LEADER" : `+${(0.8 + idx * 0.1).toFixed(3)}s`;

                            return (
                                <motion.div 
                                    key={car.id}
                                    layout
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ 
                                        opacity: 1, 
                                        x: 0,
                                        backgroundColor: gained ? 'rgba(34,197,94,0.1)' : lost ? 'rgba(239,68,68,0.1)' : isFocus ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0)'
                                    }}
                                    transition={{ 
                                        layout: { type: 'spring', stiffness: 400, damping: 40 },
                                        backgroundColor: { duration: 0.5 }
                                    }}
                                    onClick={() => setFocusedDriver(car.id)}
                                    className={cn(
                                        "grid grid-cols-[45px_1fr_90px_60px] gap-2 px-4 py-3 my-0.5 items-center cursor-pointer transition-all rounded-lg group relative border border-transparent",
                                        isFocus ? "border-white/10 shadow-2xl z-10" : "hover:bg-white/[0.03]"
                                    )}
                                >
                                    {/* Position Indicator */}
                                    <div className="flex items-center justify-center relative">
                                        <span className={cn(
                                            "text-xs font-black italic tracking-tighter",
                                            isFocus ? "text-f1-red scale-125" : "text-white/80"
                                        )}>
                                            {car.position}
                                        </span>
                                        {gained && <motion.div initial={{scale:0}} animate={{scale:1}} className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_#22c55e]" />}
                                    </div>
                                    
                                    {/* Driver Data */}
                                    <div className="flex items-center gap-4 overflow-hidden">
                                        <div className="w-1.5 h-7 rounded-full shrink-0 shadow-lg" style={{ backgroundColor: teamColor }} />
                                        <div className="flex flex-col truncate">
                                            <div className="flex items-baseline gap-2">
                                                <span className="text-sm font-black text-white/90 group-hover:text-f1-red transition-colors uppercase italic leading-none">
                                                    {car.id}
                                                </span>
                                                <span className="text-[8px] text-white/20 font-black truncate uppercase tracking-widest hidden sm:inline">
                                                    {driver?.team}
                                                </span>
                                            </div>
                                            {isFocus && (
                                                <div className="flex items-center gap-1.5 mt-1">
                                                    <div className="w-1 h-1 bg-f1-red rounded-full" />
                                                    <span className="text-[7px] text-f1-red font-black uppercase tracking-[0.2em]">Live Tracking Focal</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-col items-end gap-1 px-2">
                                        <div className="flex items-center gap-1.5 justify-end">
                                            {car.is_battling && idx > 0 && (
                                                <motion.span 
                                                    initial={{ opacity: 0, scale: 0.5 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    className="px-1 py-0.5 bg-yellow-500/20 text-yellow-500 text-[7px] font-black rounded border border-yellow-500/30 tracking-tighter"
                                                >
                                                    DRS
                                                </motion.span>
                                            )}
                                            <span className={cn(
                                                "text-[10px] font-black tabular-nums tracking-tighter",
                                                isFocus ? "text-f1-red" : idx === 0 ? "text-white/60" : "text-white/40"
                                            )}>
                                                {interval}
                                            </span>
                                        </div>
                                        <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${Math.min(100, Math.max(10, 100 - (idx * 12)))}%` }}
                                                className="h-full bg-white/20"
                                                style={{ backgroundColor: teamColor, opacity: 0.6 }}
                                            />
                                        </div>
                                    </div>
                                    
                                    {/* Sector Mini-info */}
                                    <div className="flex flex-col items-end opacity-40 group-hover:opacity-100 transition-opacity">
                                        <span className="text-[8px] font-black text-white italic">S{car.sector || 1}</span>
                                        <span className="text-[7px] font-bold text-white/40">{car.speed} KM/H</span>
                                    </div>

                                    {/* Overtake Highlight */}
                                    {gained && (
                                        <motion.div 
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: [0, 1, 0] }}
                                            className="absolute inset-0 bg-green-500/10 rounded-lg pointer-events-none"
                                        />
                                    )}
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            </div>
            
            {/* Footer Status */}
            <div className="px-6 py-4 bg-white/[0.02] border-t border-white/10 flex justify-between items-center text-[9px] font-black uppercase tracking-[0.3em] text-white/10 shrink-0">
                <div className="flex items-center gap-4">
                    <span className="text-white/30">Session Identifier: R</span>
                    <div className="w-1 h-1 bg-white/10 rounded-full" />
                    <span>Lap {lap} of {totalLaps}</span>
                </div>
                {focusedDriverId && (
                    <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-f1-red">Locked to focal</motion.div>
                )}
            </div>
        </div>
    );
};

export default Leaderboard;

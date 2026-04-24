import React, { useRef, useEffect } from 'react';
import { useRaceStore } from '../../store/useRaceStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Thermometer } from 'lucide-react';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const Leaderboard = () => {
    const { telemetry, drivers, focusedDriverId, setFocusedDriver, lap, totalLaps } = useRaceStore();
    const prevPositions = useRef({});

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
                    <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-pitclub-red leading-none mb-1">Live Classification</h2>
                    <h1 className="text-sm font-black italic uppercase text-white/90">2026 Season Dynamics</h1>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-pitclub-red/10 rounded border border-pitclub-red/20 shadow-neon-red">
                    <div className="w-1.5 h-1.5 rounded-full bg-pitclub-red animate-pulse" />
                    <span className="text-[10px] font-black text-pitclub-red uppercase tracking-widest">Active Sim</span>
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto custom-scrollbar bg-black/20">
                <div className="grid grid-cols-[40px_1fr_80px_60px_60px] gap-2 px-6 py-4 text-[9px] text-white/20 uppercase font-black tracking-[0.2em] border-b border-white/5 sticky top-0 bg-[#0a0a0a]/95 backdrop-blur-md z-20">
                    <span>Pos</span>
                    <span>Driver</span>
                    <span className="text-right">Interval</span>
                    <span className="text-right flex items-center justify-end gap-1"><Zap size={8} /> ERS</span>
                    <span className="text-right flex items-center justify-end gap-1"><Thermometer size={8} /> TEMP</span>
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
                            
                            const interval = idx === 0 ? "LEADER" : car.gap || `+${(0.8 + idx * 0.1).toFixed(3)}s`;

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
                                        "grid grid-cols-[40px_1fr_80px_60px_60px] gap-2 px-4 py-3 my-0.5 items-center cursor-pointer transition-all rounded-lg group relative border border-transparent",
                                        isFocus ? "border-white/10 shadow-2xl z-10" : "hover:bg-white/[0.03]"
                                    )}
                                >
                                    <div className="flex items-center justify-center relative">
                                        <span className={cn(
                                            "text-xs font-black italic tracking-tighter",
                                            isFocus ? "text-pitclub-red scale-125" : "text-white/80"
                                        )}>
                                            {car.position}
                                        </span>
                                        {gained && <motion.div initial={{scale:0}} animate={{scale:1}} className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full shadow-[0_0_8px_#22c55e]" />}
                                    </div>
                                    
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="w-1 h-6 rounded-full shrink-0 shadow-lg" style={{ backgroundColor: teamColor }} />
                                        <div className="flex flex-col truncate">
                                            <span className="text-xs font-black text-white/90 uppercase italic leading-none">{car.id}</span>
                                            <span className="text-[7px] text-white/20 font-black truncate uppercase tracking-widest">{driver?.team}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex flex-col items-end gap-1 px-2">
                                        <div className="flex items-center gap-1 justify-end">
                                            {car.is_battling && (
                                                <span className="px-1 py-0.5 bg-yellow-500/20 text-yellow-500 text-[6px] font-black rounded border border-yellow-500/30">DRS</span>
                                            )}
                                            <span className={cn(
                                                "text-[10px] font-black tabular-nums tracking-tighter",
                                                idx === 0 ? "text-white/60" : "text-white/40"
                                            )}>
                                                {interval}
                                            </span>
                                        </div>
                                    </div>
                                    
                                    {/* ERS BAR */}
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="w-12 h-1 bg-white/5 rounded-full overflow-hidden">
                                            <motion.div 
                                                animate={{ width: `${car.ers || 0}%` }}
                                                className={cn("h-full", (car.ers || 0) < 20 ? "bg-red-500" : "bg-pitclub-red")}
                                            />
                                        </div>
                                        <span className="text-[7px] font-bold text-white/30">{car.ers || 0}%</span>
                                    </div>

                                    {/* TYRE TEMP */}
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="w-12 h-1 bg-white/5 rounded-full overflow-hidden">
                                            <motion.div 
                                                animate={{ width: `${Math.min(100, ((car.tyre_temp || 90) - 80) * 2.5)}%` }}
                                                className={cn("h-full", (car.tyre_temp || 90) > 110 ? "bg-red-500" : "bg-blue-400")}
                                            />
                                        </div>
                                        <span className="text-[7px] font-bold text-white/30">{car.tyre_temp || 0}°C</span>
                                    </div>

                                    {gained && <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} className="absolute inset-0 bg-green-500/10 rounded-lg pointer-events-none" />}
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            </div>
            
            <div className="px-6 py-4 bg-white/[0.02] border-t border-white/10 flex justify-between items-center text-[9px] font-black uppercase tracking-[0.3em] text-white/10 shrink-0">
                <div className="flex items-center gap-4">
                    <span>Round Intelligence Alpha</span>
                    <div className="w-1 h-1 bg-white/10 rounded-full" />
                    <span>Lap {lap} of {totalLaps}</span>
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;

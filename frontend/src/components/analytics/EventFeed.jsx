import React from 'react';
import { useRaceStore } from '../../store/useRaceStore';
import { Activity, Zap, Flag, History, MessageSquare, Sword, Trophy } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const EventFeed = () => {
    const { events } = useRaceStore();

    return (
        <div className="flex flex-col h-full bg-[#0a0a0a] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
            <div className="px-6 py-4 bg-white/[0.02] border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <History size={14} className="text-[#E10600]" />
                    <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50">Intelligence Feed</h2>
                </div>
                <span className="text-[8px] font-black text-white/20 bg-white/5 px-2 py-0.5 rounded uppercase tracking-widest">v4.0_Live</span>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 py-6 relative custom-scrollbar">
                <div className="absolute left-[31px] top-0 bottom-0 w-px bg-white/5" />
                
                <div className="space-y-8">
                    <AnimatePresence initial={false}>
                        {events.map((event, idx) => {
                            const isRadio = event.type === 'RADIO';
                            const isOvertake = event.type === 'OVERTAKE';
                            const isBattle = event.type === 'BATTLE';
                            const isLap = event.type === 'LAP';

                            return (
                                <motion.div 
                                    key={`${event.type}-${event.timestamp}-${idx}`}
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    className="flex items-start gap-5 relative z-10"
                                >
                                    <div className={cn(
                                        "w-2.5 h-2.5 rounded-full mt-1.5 ring-[6px] ring-[#0a0a0a] shrink-0 z-20",
                                        isOvertake ? "bg-green-500 shadow-[0_0_10px_#22c55e]" : 
                                        isBattle ? "bg-yellow-500 shadow-[0_0_10px_#eab308]" : 
                                        isRadio ? "bg-[#E10600] shadow-[0_0_10px_#E10600]" : "bg-blue-500 shadow-[0_0_10px_#3b82f6]"
                                    )} />
                                    
                                    <div className="flex flex-col gap-2 min-w-0 flex-1">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className={cn(
                                                    "px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-widest border",
                                                    isOvertake ? "bg-green-500/10 border-green-500/20 text-green-500" :
                                                    isBattle ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-500" :
                                                    isRadio ? "bg-[#E10600]/10 border-[#E10600]/20 text-[#E10600]" : "bg-white/5 border-white/10 text-white/40"
                                                )}>
                                                    {event.type}
                                                </span>
                                                {isRadio && <MessageSquare size={10} className="text-[#E10600]" />}
                                                {isBattle && <Sword size={10} className="text-yellow-500" />}
                                                {isOvertake && <Trophy size={10} className="text-green-500" />}
                                            </div>
                                            <span className="text-[9px] font-bold text-white/10 tabular-nums">T+{Math.floor(event.timestamp || 0)}s</span>
                                        </div>
                                        <div className={cn(
                                            "p-3 rounded-xl border relative",
                                            isRadio ? "bg-white/[0.03] border-white/10" : "bg-transparent border-transparent p-0"
                                        )}>
                                            {isRadio && <div className="absolute -left-1.5 top-3 w-3 h-3 bg-white/[0.03] border-l border-b border-white/10 rotate-45" />}
                                            <p className={cn(
                                                "text-[11px] leading-relaxed font-bold",
                                                isRadio ? "text-white/80 italic" : "text-white/60"
                                            )}>
                                                {event.message}
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default EventFeed;

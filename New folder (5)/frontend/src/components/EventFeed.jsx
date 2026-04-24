import React from 'react';
import { useRaceStore } from '../store/useRaceStore';
import { Activity, Zap, Flag, History } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const EventFeed = () => {
    const { events } = useRaceStore();

    return (
        <div className="flex flex-col h-full bg-f1-dark border border-white/5 rounded-2xl overflow-hidden shadow-xl">
            <div className="px-6 py-4 bg-white/2 border-b border-white/10 flex items-center gap-3">
                <History size={16} className="text-white/40" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Race Events</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 py-4 relative custom-scrollbar">
                {/* Timeline Line */}
                <div className="absolute left-[31px] top-0 bottom-0 w-px bg-white/5" />
                
                <div className="space-y-6">
                    <AnimatePresence initial={false}>
                        {events.map((event, idx) => (
                            <motion.div 
                                key={`${event.type}-${event.timestamp}-${idx}`}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-start gap-4 relative z-10"
                            >
                                <div className={cn(
                                    "w-3 h-3 rounded-full mt-1.5 ring-4 ring-f1-dark shrink-0",
                                    event.type === 'OVERTAKE' ? "bg-yellow-500" : 
                                    event.type === 'PIT' ? "bg-f1-red" : "bg-blue-500"
                                )} />
                                
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <span className="px-1.5 py-0.5 bg-white/5 rounded text-[8px] font-black text-white/60 uppercase">
                                            {new Date(event.timestamp || 0).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                        </span>
                                        {event.type === 'OVERTAKE' && <Zap size={10} className="text-yellow-500" />}
                                    </div>
                                    <p className="text-[11px] font-bold text-white/80 leading-snug">
                                        {event.message}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default EventFeed;

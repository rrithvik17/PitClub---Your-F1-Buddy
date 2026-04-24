import React from 'react';
import { useRaceStore } from '../store/useRaceStore';
import { Radio } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const RadioPanel = () => {
    // Mocking some radio messages for the V2 look
    const messages = [
        { id: 1, driver: 'HAM', team: 'Mercedes', text: "Tyres are starting to go, feeling some vibration.", type: 'driver' },
        { id: 2, driver: 'LEC', team: 'Ferrari', text: "Box this lap, box for hards.", type: 'engineer', to: 'LEC' }
    ];

    return (
        <div className="flex flex-col h-full bg-f1-dark border border-white/5 rounded-2xl overflow-hidden shadow-xl">
            <div className="px-6 py-4 bg-white/2 border-b border-white/10 flex items-center gap-3">
                <Radio size={16} className="text-f1-red animate-pulse" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Team Radio</h2>
            </div>
            
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 custom-scrollbar">
                <AnimatePresence>
                    {messages.map((msg) => (
                        <motion.div 
                            key={msg.id}
                            initial={{ opacity: 0, scale: 0.9, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className="flex flex-col gap-1.5"
                        >
                            <div className="flex items-center gap-2 px-1">
                                <span className="text-[9px] font-black text-f1-red uppercase">{msg.driver}</span>
                                <span className="text-[8px] text-white/20 font-bold uppercase tracking-widest">{msg.team}</span>
                            </div>
                            <div className="bg-white/5 rounded-2xl rounded-tl-none p-3 border border-white/5 relative">
                                <div className="absolute -top-1 -left-1 w-2 h-2 bg-white/5 rotate-45 border-l border-t border-white/5" />
                                <p className="text-[11px] text-white/80 leading-relaxed italic italic-font">
                                    "{msg.text}"
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default RadioPanel;

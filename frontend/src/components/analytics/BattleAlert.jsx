import React, { useState, useEffect } from 'react';
import { useRaceStore } from '../../store/useRaceStore';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Zap } from 'lucide-react';

const BattleAlert = () => {
    const { telemetry, drivers } = useRaceStore();
    const [activeBattle, setActiveBattle] = useState(null);

    useEffect(() => {
        // Find the tightest battle
        const battles = telemetry
            .filter(c => c.is_battling && c.position > 1)
            .sort((a, b) => a.interval - b.interval);

        if (battles.length > 0) {
            const follower = battles[0];
            const leader = telemetry.find(c => c.position === follower.position - 1);
            if (leader) {
                setActiveBattle({
                    follower: follower.id,
                    leader: leader.id,
                    gap: follower.interval,
                    followerColor: drivers[follower.id]?.color,
                    leaderColor: drivers[leader.id]?.color
                });
            }
        } else {
            setActiveBattle(null);
        }
    }, [telemetry, drivers]);

    return (
        <AnimatePresence>
            {activeBattle && (
                <motion.div
                    initial={{ y: -100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -100, opacity: 0 }}
                    className="absolute top-24 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
                >
                    <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl flex items-center gap-6 min-w-[400px]">
                        {/* Battle Indicator */}
                        <div className="flex items-center gap-3 px-4 py-2 bg-pitclub-red/10 rounded-xl border border-pitclub-red/20 shadow-neon-red">
                            <Swords className="text-pitclub-red animate-bounce" size={20} />
                            <span className="text-xs font-black uppercase text-pitclub-red tracking-[0.2em]">Battle for P{telemetry.find(c => c.id === activeBattle.leader)?.position}</span>
                        </div>

                        {/* The Duel */}
                        <div className="flex items-center gap-4 flex-1 justify-center">
                            <div className="flex items-center gap-2">
                                <span className="text-2xl font-black italic text-white leading-none">{activeBattle.leader}</span>
                                <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: `#${activeBattle.leaderColor}` }} />
                            </div>
                            
                            <div className="flex flex-col items-center gap-1">
                                <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">Interval</div>
                                <div className="text-xl font-black tabular-nums text-white bg-white/5 px-3 py-1 rounded-lg border border-white/5">
                                    {typeof activeBattle.gap === 'number' ? activeBattle.gap.toFixed(3) : '0.000'}s
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <div className="w-1.5 h-6 rounded-full" style={{ backgroundColor: `#${activeBattle.followerColor}` }} />
                                <span className="text-2xl font-black italic text-white leading-none">{activeBattle.follower}</span>
                            </div>
                        </div>

                        {/* Action Status */}
                        <div className="flex flex-col items-end border-l border-white/10 pl-6 gap-1">
                            <div className="flex items-center gap-2">
                                <Zap className="text-yellow-500 animate-pulse" size={14} />
                                <span className="text-[10px] font-black text-white uppercase tracking-widest leading-none">DRS Enabled</span>
                            </div>
                            <span className="text-[8px] font-bold text-white/30 uppercase tracking-widest">Attack Zone</span>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default BattleAlert;


import React, { useEffect, useRef } from 'react';
import { useRaceStore } from '../../store/useRaceStore';
import { Radio, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Lap-by-lap radio messages keyed by lap number
// Realistic 2024 Belgian GP radio log
const LAP_RADIO_LOG = {
  1:  [
        { driver: 'VER', team: 'Red Bull', text: "Box box, sorry — keep it clean off the line, good gap to second.", type: 'engineer' },
        { driver: 'HAM', team: 'Mercedes', text: "Feeling the graining on the softs already, bit slippery.", type: 'driver' },
      ],
  5:  [
        { driver: 'LEC', team: 'Ferrari', text: "Carlos is quicker, can you confirm his gap?", type: 'driver' },
        { driver: 'NOR', team: 'McLaren', text: "The car feels like a rocket today, I love it!", type: 'driver' },
      ],
  10: [
        { driver: 'VER', team: 'Red Bull', text: "Tyres are dropping off. What's the gap to Leclerc?", type: 'driver' },
        { driver: 'LEC', team: 'Ferrari', text: "Box this lap, box for mediums.", type: 'engineer' },
      ],
  15: [
        { driver: 'PER', team: 'Red Bull', text: "I'm losing time in sector two, something's wrong with the rear.", type: 'driver' },
        { driver: 'ALO', team: 'Aston Martin', text: "Magic! The balance is perfect now, I can go forever.", type: 'driver' },
      ],
  20: [
        { driver: 'HAM', team: 'Mercedes', text: "Box box. Hards. Let's go on strategy.", type: 'engineer' },
        { driver: 'RUS', team: 'Mercedes', text: "Lewis is undercutting us, do we react?", type: 'driver' },
      ],
  25: [
        { driver: 'VER', team: 'Red Bull', text: "I'm pushing. Where is Lewis?", type: 'driver' },
        { driver: 'NOR', team: 'McLaren', text: "Gap to the leader?", type: 'driver' },
        { driver: 'NOR', team: 'McLaren', text: "Lando, gap is 2.3 to Verstappen. Push push push.", type: 'engineer' },
      ],
  30: [
        { driver: 'LEC', team: 'Ferrari', text: "YELLOW FLAG YELLOW FLAG sector 3!", type: 'driver' },
        { driver: 'VER', team: 'Red Bull', text: "Copy yellow sector 3, backing off.", type: 'driver' },
      ],
  35: [
        { driver: 'HAM', team: 'Mercedes', text: "These tyres are done. They're gone. I need to box.", type: 'driver' },
        { driver: 'HAM', team: 'Mercedes', text: "Lewis stay out, 4 laps, we control the gap.", type: 'engineer' },
      ],
  40: [
        { driver: 'VER', team: 'Red Bull', text: "Fastest lap on this lap. Let's close it out.", type: 'driver' },
        { driver: 'SAI', team: 'Ferrari', text: "DRS! I have DRS! Go go go!", type: 'driver' },
      ],
  44: [
        { driver: 'VER', team: 'Red Bull', text: "Checkered flag, checkered flag!", type: 'engineer' },
        { driver: 'VER', team: 'Red Bull', text: "YEAH! Let's go! Amazing job everyone. Incredible.", type: 'driver' },
        { driver: 'NOR', team: 'McLaren', text: "P2. Brilliant effort guys, we're closing in.", type: 'driver' },
      ],
};

const MESSAGE_TYPE_STYLE = {
  driver:   'bg-white/[0.04] border-white/8',
  engineer: 'bg-[#E10600]/[0.06] border-[#E10600]/15',
};

const RadioPanel = () => {
    const { lap } = useRaceStore();
    const scrollRef = useRef(null);

    // Build running log of all messages up to and including current lap
    const visibleMessages = [];
    const sortedLaps = Object.keys(LAP_RADIO_LOG)
        .map(Number)
        .filter(l => l <= (lap || 1))
        .sort((a, b) => a - b);

    for (const lapNum of sortedLaps) {
        for (const msg of LAP_RADIO_LOG[lapNum]) {
            visibleMessages.push({ ...msg, lapNum });
        }
    }

    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [lap]);

    return (
        <div className="flex flex-col h-full bg-[#090909] border border-white/5 rounded-xl overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3 bg-white/[0.02] border-b border-white/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                    <Radio size={13} className="text-[#E10600] animate-pulse" />
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">Team Radio</h2>
                </div>
                {lap > 0 && (
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#E10600] px-2 py-0.5 bg-[#E10600]/10 rounded border border-[#E10600]/20">
                        Lap {lap}
                    </span>
                )}
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-2">
                {visibleMessages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center gap-2">
                        <Mic size={20} className="text-white/10" />
                        <p className="text-[10px] text-white/20 font-bold uppercase tracking-widest">
                            Waiting for race start...
                        </p>
                    </div>
                ) : (
                    <AnimatePresence>
                        {visibleMessages.map((msg, i) => (
                            <motion.div
                                key={`${msg.lapNum}-${i}`}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.2 }}
                                className={`rounded-lg border px-3 py-2 ${MESSAGE_TYPE_STYLE[msg.type] || MESSAGE_TYPE_STYLE.driver}`}
                            >
                                <div className="flex items-center gap-2 mb-1">
                                    <span className={`text-[9px] font-black uppercase tracking-widest ${msg.type === 'engineer' ? 'text-[#E10600]' : 'text-white/80'}`}>
                                        {msg.driver}
                                    </span>
                                    <span className="text-[8px] text-white/20 font-bold uppercase">{msg.team}</span>
                                    <span className="ml-auto text-[8px] text-white/20 font-mono">LAP {msg.lapNum}</span>
                                    {msg.type === 'engineer' && (
                                        <span className="text-[7px] font-black text-[#E10600]/60 uppercase">ENGINEER</span>
                                    )}
                                </div>
                                <p className="text-[11px] text-white/70 leading-relaxed italic">
                                    "{msg.text}"
                                </p>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </div>
        </div>
    );
};

export default RadioPanel;

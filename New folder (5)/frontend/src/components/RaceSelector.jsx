import React from 'react';
import { useRaceStore } from '../store/useRaceStore';
import { ChevronDown, Globe } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const RaceSelector = () => {
    const { sendCmd } = useRaceStore();
    
    const races = [
        { id: 'belgium-2024', name: 'Belgian GP 2024', track: 'Spa-Francorchamps' },
        { id: 'monaco-2024', name: 'Monaco GP 2024', track: 'Monaco' },
        { id: 'silverstone-2024', name: 'British GP 2024', track: 'Silverstone' }
    ];

    const handleSelect = (raceId) => {
        const [gp, year] = raceId.split('-');
        sendCmd({ type: 'select_race', year: parseInt(year), gp });
    };

    return (
        <div className="relative group">
            <button className="flex items-center gap-3 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all">
                <Globe size={14} className="text-f1-red" />
                <div className="flex flex-col items-start">
                    <span className="text-[9px] font-black uppercase tracking-widest text-white/30">Event Selection</span>
                    <span className="text-[11px] font-bold text-white">Belgian Grand Prix 2024</span>
                </div>
                <ChevronDown size={14} className="text-white/20 group-hover:text-white transition-colors" />
            </button>
            
            {/* Simple dropdown mock */}
            <div className="absolute top-full left-0 mt-2 w-64 bg-f1-dark border border-white/10 rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto transition-all translate-y-2 group-hover:translate-y-0 z-50 overflow-hidden">
                {races.map((race) => (
                    <button 
                        key={race.id}
                        onClick={() => handleSelect(race.id)}
                        className="w-full px-4 py-3 text-left hover:bg-white/5 border-b border-white/5 last:border-0 transition-colors flex flex-col"
                    >
                        <span className="text-[11px] font-bold text-white">{race.name}</span>
                        <span className="text-[9px] text-white/30 uppercase tracking-tighter">{race.track}</span>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default RaceSelector;

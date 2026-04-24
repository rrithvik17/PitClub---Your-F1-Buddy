import React, { useState } from 'react';
import { useRaceStore } from '../../store/useRaceStore';
import { ChevronDown, Globe, CheckCircle } from 'lucide-react';

// Full list of completed F1 race events from 2021-2025 (sorted newest first)
const PAST_RACES = [
  // 2025
  { id: 'bahrain-2025',    name: 'Bahrain GP 2025',          track: 'Bahrain International Circuit', year: 2025 },
  { id: 'saudi_arabia-2025', name: 'Saudi Arabian GP 2025', track: 'Jeddah Corniche Circuit',        year: 2025 },
  { id: 'australia-2025', name: 'Australian GP 2025',        track: 'Albert Park',                   year: 2025 },
  { id: 'japan-2025',     name: 'Japanese GP 2025',          track: 'Suzuka',                        year: 2025 },
  { id: 'china-2025',     name: 'Chinese GP 2025',           track: 'Shanghai',                      year: 2025 },
  { id: 'miami-2025',     name: 'Miami GP 2025',             track: 'Miami International Autodrome', year: 2025 },
  { id: 'monaco-2025',    name: 'Monaco GP 2025',            track: 'Circuit de Monaco',             year: 2025 },
  { id: 'spain-2025',     name: 'Spanish GP 2025',           track: 'Barcelona',                     year: 2025 },
  { id: 'canada-2025',    name: 'Canadian GP 2025',          track: 'Circuit Gilles Villeneuve',     year: 2025 },
  { id: 'austria-2025',   name: 'Austrian GP 2025',          track: 'Red Bull Ring',                 year: 2025 },
  { id: 'great_britain-2025', name: 'British GP 2025',       track: 'Silverstone',                   year: 2025 },
  { id: 'belgium-2025',   name: 'Belgian GP 2025',           track: 'Spa-Francorchamps',             year: 2025 },
  { id: 'hungary-2025',   name: 'Hungarian GP 2025',         track: 'Hungaroring',                   year: 2025 },
  { id: 'netherlands-2025', name: 'Dutch GP 2025',           track: 'Zandvoort',                     year: 2025 },
  { id: 'monza-2025',     name: 'Italian GP 2025',           track: 'Monza',                         year: 2025 },
  { id: 'azerbaijan-2025', name: 'Azerbaijan GP 2025',       track: 'Baku City Circuit',             year: 2025 },
  { id: 'singapore-2025', name: 'Singapore GP 2025',         track: 'Marina Bay',                    year: 2025 },
  { id: 'united_states-2025', name: 'US GP 2025',            track: 'Circuit of the Americas',      year: 2025 },
  { id: 'mexico-2025',    name: 'Mexico City GP 2025',       track: 'Autodromo Hermanos Rodriguez',  year: 2025 },
  { id: 'brazil-2025',    name: 'São Paulo GP 2025',         track: 'Interlagos',                    year: 2025 },
  { id: 'las_vegas-2025', name: 'Las Vegas GP 2025',         track: 'Las Vegas Strip',               year: 2025 },
  { id: 'qatar-2025',     name: 'Qatar GP 2025',             track: 'Losail Circuit',                year: 2025 },
  { id: 'abu_dhabi-2025', name: 'Abu Dhabi GP 2025',         track: 'Yas Marina',                    year: 2025 },
  // 2024
  { id: 'bahrain-2024',   name: 'Bahrain GP 2024',           track: 'Bahrain Int\'l Circuit',        year: 2024 },
  { id: 'saudi_arabia-2024', name: 'Saudi Arabian GP 2024',  track: 'Jeddah Corniche Circuit',       year: 2024 },
  { id: 'australia-2024', name: 'Australian GP 2024',        track: 'Albert Park',                   year: 2024 },
  { id: 'japan-2024',     name: 'Japanese GP 2024',          track: 'Suzuka',                        year: 2024 },
  { id: 'china-2024',     name: 'Chinese GP 2024',           track: 'Shanghai',                      year: 2024 },
  { id: 'miami-2024',     name: 'Miami GP 2024',             track: 'Miami International Autodrome', year: 2024 },
  { id: 'monaco-2024',    name: 'Monaco GP 2024',            track: 'Circuit de Monaco',             year: 2024 },
  { id: 'canada-2024',    name: 'Canadian GP 2024',          track: 'Circuit Gilles Villeneuve',     year: 2024 },
  { id: 'spain-2024',     name: 'Spanish GP 2024',           track: 'Barcelona',                     year: 2024 },
  { id: 'austria-2024',   name: 'Austrian GP 2024',          track: 'Red Bull Ring',                 year: 2024 },
  { id: 'great_britain-2024', name: 'British GP 2024',       track: 'Silverstone',                   year: 2024 },
  { id: 'hungary-2024',   name: 'Hungarian GP 2024',         track: 'Hungaroring',                   year: 2024 },
  { id: 'belgium-2024',   name: 'Belgian GP 2024 ★',        track: 'Spa-Francorchamps',             year: 2024, isDefault: true },
  { id: 'netherlands-2024', name: 'Dutch GP 2024',           track: 'Zandvoort',                     year: 2024 },
  { id: 'monza-2024',     name: 'Italian GP 2024',           track: 'Monza',                         year: 2024 },
  { id: 'azerbaijan-2024', name: 'Azerbaijan GP 2024',       track: 'Baku City Circuit',             year: 2024 },
  { id: 'singapore-2024', name: 'Singapore GP 2024',         track: 'Marina Bay',                    year: 2024 },
  { id: 'united_states-2024', name: 'US GP 2024',            track: 'Circuit of the Americas',      year: 2024 },
  { id: 'mexico-2024',    name: 'Mexico City GP 2024',       track: 'Autodromo Hermanos Rodriguez',  year: 2024 },
  { id: 'brazil-2024',    name: 'São Paulo GP 2024',         track: 'Interlagos',                    year: 2024 },
  { id: 'las_vegas-2024', name: 'Las Vegas GP 2024',         track: 'Las Vegas Strip',               year: 2024 },
  { id: 'qatar-2024',     name: 'Qatar GP 2024',             track: 'Losail Circuit',                year: 2024 },
  { id: 'abu_dhabi-2024', name: 'Abu Dhabi GP 2024',         track: 'Yas Marina',                    year: 2024 },
  // 2023
  { id: 'bahrain-2023',   name: 'Bahrain GP 2023',           track: 'Bahrain Int\'l Circuit',        year: 2023 },
  { id: 'saudi_arabia-2023', name: 'Saudi Arabian GP 2023',  track: 'Jeddah Corniche Circuit',       year: 2023 },
  { id: 'australia-2023', name: 'Australian GP 2023',        track: 'Albert Park',                   year: 2023 },
  { id: 'monaco-2023',    name: 'Monaco GP 2023',            track: 'Circuit de Monaco',             year: 2023 },
  { id: 'spain-2023',     name: 'Spanish GP 2023',           track: 'Barcelona',                     year: 2023 },
  { id: 'canada-2023',    name: 'Canadian GP 2023',          track: 'Circuit Gilles Villeneuve',     year: 2023 },
  { id: 'great_britain-2023', name: 'British GP 2023',       track: 'Silverstone',                   year: 2023 },
  { id: 'hungary-2023',   name: 'Hungarian GP 2023',         track: 'Hungaroring',                   year: 2023 },
  { id: 'belgium-2023',   name: 'Belgian GP 2023',           track: 'Spa-Francorchamps',             year: 2023 },
  { id: 'netherlands-2023', name: 'Dutch GP 2023',           track: 'Zandvoort',                     year: 2023 },
  { id: 'monza-2023',     name: 'Italian GP 2023',           track: 'Monza',                         year: 2023 },
  { id: 'singapore-2023', name: 'Singapore GP 2023',         track: 'Marina Bay',                    year: 2023 },
  { id: 'japan-2023',     name: 'Japanese GP 2023',          track: 'Suzuka',                        year: 2023 },
  { id: 'united_states-2023', name: 'US GP 2023',            track: 'Circuit of the Americas',      year: 2023 },
  { id: 'mexico-2023',    name: 'Mexico City GP 2023',       track: 'Autodromo Hermanos Rodriguez',  year: 2023 },
  { id: 'brazil-2023',    name: 'São Paulo GP 2023',         track: 'Interlagos',                    year: 2023 },
  { id: 'abu_dhabi-2023', name: 'Abu Dhabi GP 2023',         track: 'Yas Marina',                    year: 2023 },
  // 2022
  { id: 'bahrain-2022',   name: 'Bahrain GP 2022',           track: 'Bahrain Int\'l Circuit',        year: 2022 },
  { id: 'saudi_arabia-2022', name: 'Saudi Arabian GP 2022',  track: 'Jeddah Corniche Circuit',       year: 2022 },
  { id: 'australia-2022', name: 'Australian GP 2022',        track: 'Albert Park',                   year: 2022 },
  { id: 'monaco-2022',    name: 'Monaco GP 2022',            track: 'Circuit de Monaco',             year: 2022 },
  { id: 'spain-2022',     name: 'Spanish GP 2022',           track: 'Barcelona',                     year: 2022 },
  { id: 'canada-2022',    name: 'Canadian GP 2022',          track: 'Circuit Gilles Villeneuve',     year: 2022 },
  { id: 'great_britain-2022', name: 'British GP 2022',       track: 'Silverstone',                   year: 2022 },
  { id: 'hungary-2022',   name: 'Hungarian GP 2022',         track: 'Hungaroring',                   year: 2022 },
  { id: 'belgium-2022',   name: 'Belgian GP 2022',           track: 'Spa-Francorchamps',             year: 2022 },
  { id: 'japan-2022',     name: 'Japanese GP 2022',          track: 'Suzuka',                        year: 2022 },
  { id: 'monza-2022',     name: 'Italian GP 2022',           track: 'Monza',                         year: 2022 },
  { id: 'abu_dhabi-2022', name: 'Abu Dhabi GP 2022',         track: 'Yas Marina',                    year: 2022 },
  // 2021
  { id: 'bahrain-2021',   name: 'Bahrain GP 2021',           track: 'Bahrain Int\'l Circuit',        year: 2021 },
  { id: 'monaco-2021',    name: 'Monaco GP 2021',            track: 'Circuit de Monaco',             year: 2021 },
  { id: 'great_britain-2021', name: 'British GP 2021',       track: 'Silverstone',                   year: 2021 },
  { id: 'italy-2021',     name: 'Italian GP 2021',           track: 'Monza',                         year: 2021 },
  { id: 'abu_dhabi-2021', name: 'Abu Dhabi GP 2021',         track: 'Yas Marina',                    year: 2021 },
];

const YEARS = [2025, 2024, 2023, 2022, 2021];

const RaceSelector = () => {
    const { sendCmd } = useRaceStore();
    const [open, setOpen] = useState(false);
    const [selectedYear, setSelectedYear] = useState(2024);
    const [selectedRace, setSelectedRace] = useState(PAST_RACES.find(r => r.isDefault) || PAST_RACES[23]);

    const racesForYear = PAST_RACES.filter(r => r.year === selectedYear);

    const handleSelect = (race) => {
        setSelectedRace(race);
        setOpen(false);
        const parts = race.id.split('-');
        const year  = parseInt(parts[parts.length - 1]);
        const gp    = parts.slice(0, -1).join('_');
        sendCmd({ type: 'select_race', year, gp });
    };

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-3 px-4 py-2 bg-white/5 hover:bg-white/8 border border-white/10 rounded-lg transition-all"
            >
                <Globe size={13} className="text-[#E10600]" />
                <div className="flex flex-col items-start">
                    <span className="text-[8px] font-black uppercase tracking-widest text-white/30">Event Selection</span>
                    <span className="text-[11px] font-bold text-white leading-tight">{selectedRace.name}</span>
                </div>
                <ChevronDown size={13} className={`text-white/20 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className="absolute top-full left-0 mt-2 w-[340px] bg-[#0a0a0a] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden">
                    {/* Year tabs */}
                    <div className="flex border-b border-white/5">
                        {YEARS.map(year => (
                            <button
                                key={year}
                                onClick={() => setSelectedYear(year)}
                                className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest transition-colors ${
                                    selectedYear === year
                                        ? 'text-[#E10600] border-b-2 border-[#E10600]'
                                        : 'text-white/30 hover:text-white'
                                }`}
                            >
                                {year}
                            </button>
                        ))}
                    </div>

                    {/* Race list */}
                    <div className="max-h-72 overflow-y-auto">
                        {racesForYear.map((race) => (
                            <button
                                key={race.id}
                                onClick={() => handleSelect(race)}
                                className={`w-full px-4 py-2.5 text-left hover:bg-white/5 border-b border-white/[0.03] last:border-0 transition-colors flex items-center justify-between ${
                                    selectedRace.id === race.id ? 'bg-[#E10600]/10' : ''
                                }`}
                            >
                                <div>
                                    <span className="text-[12px] font-bold text-white block leading-tight">{race.name.replace(` ${race.year}`, '')}</span>
                                    <span className="text-[9px] text-white/30 uppercase tracking-tighter">{race.track}</span>
                                </div>
                                {selectedRace.id === race.id && (
                                    <CheckCircle size={13} className="text-[#E10600] shrink-0" />
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="px-4 py-2 bg-white/[0.02] border-t border-white/5">
                        <p className="text-[9px] text-white/20 font-bold uppercase tracking-widest">FastF1 Telemetry — 2021 to 2025</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RaceSelector;

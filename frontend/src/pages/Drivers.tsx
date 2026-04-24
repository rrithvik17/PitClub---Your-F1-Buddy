import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const API = 'http://localhost:8000';

interface Driver {
  position: string; driver_name: string; team: string;
  points: string; wins: string; driver_id: string;
}

// ── Real 2026 grid ─────────────────────────────────────────────────────────
const FALLBACK_DRIVERS: Driver[] = [
  { position: '1',  driver_name: 'Kimi Antonelli',    team: 'Mercedes',        points: '72', wins: '2', driver_id: 'antonelli' },
  { position: '2',  driver_name: 'George Russell',    team: 'Mercedes',        points: '63', wins: '1', driver_id: 'russell' },
  { position: '3',  driver_name: 'Charles Leclerc',   team: 'Ferrari',         points: '49', wins: '0', driver_id: 'leclerc' },
  { position: '4',  driver_name: 'Lewis Hamilton',    team: 'Ferrari',         points: '41', wins: '0', driver_id: 'hamilton' },
  { position: '5',  driver_name: 'Lando Norris',      team: 'McLaren',         points: '25', wins: '0', driver_id: 'norris' },
  { position: '6',  driver_name: 'Oscar Piastri',     team: 'McLaren',         points: '21', wins: '0', driver_id: 'piastri' },
  { position: '7',  driver_name: 'Oliver Bearman',    team: 'Haas F1 Team',    points: '17', wins: '0', driver_id: 'bearman' },
  { position: '8',  driver_name: 'Pierre Gasly',      team: 'Alpine',          points: '15', wins: '0', driver_id: 'gasly' },
  { position: '9',  driver_name: 'Max Verstappen',    team: 'Red Bull Racing', points: '12', wins: '0', driver_id: 'verstappen' },
  { position: '10', driver_name: 'Liam Lawson',       team: 'Racing Bulls',    points: '10', wins: '0', driver_id: 'lawson' },
  { position: '11', driver_name: 'Arvid Lindblad',    team: 'Racing Bulls',    points: '4',  wins: '0', driver_id: 'lindblad' },
  { position: '12', driver_name: 'Isack Hadjar',      team: 'Red Bull Racing', points: '4',  wins: '0', driver_id: 'hadjar' },
  { position: '13', driver_name: 'Gabriel Bortoleto', team: 'Audi',            points: '2',  wins: '0', driver_id: 'bortoleto' },
  { position: '14', driver_name: 'Carlos Sainz',      team: 'Williams',        points: '2',  wins: '0', driver_id: 'sainz' },
  { position: '15', driver_name: 'Esteban Ocon',      team: 'Haas F1 Team',    points: '1',  wins: '0', driver_id: 'ocon' },
  { position: '16', driver_name: 'Franco Colapinto',  team: 'Alpine',          points: '1',  wins: '0', driver_id: 'colapinto' },
  { position: '17', driver_name: 'Nico Hulkenberg',   team: 'Audi',            points: '0',  wins: '0', driver_id: 'hulkenberg' },
  { position: '18', driver_name: 'Alexander Albon',   team: 'Williams',        points: '0',  wins: '0', driver_id: 'albon' },
  { position: '19', driver_name: 'Valtteri Bottas',   team: 'Cadillac',        points: '0',  wins: '0', driver_id: 'bottas' },
  { position: '20', driver_name: 'Sergio Perez',      team: 'Cadillac',        points: '0',  wins: '0', driver_id: 'perez' },
  { position: '21', driver_name: 'Fernando Alonso',   team: 'Aston Martin',    points: '0',  wins: '0', driver_id: 'alonso' },
  { position: '22', driver_name: 'Lance Stroll',      team: 'Aston Martin',    points: '0',  wins: '0', driver_id: 'stroll' },
];

const TEAM_COLORS: Record<string, string> = {
  'Red Bull Racing': '#3671C6', 'Ferrari': '#E8002D', 'McLaren': '#FF8000',
  'Mercedes': '#27F4D2', 'Aston Martin': '#229971', 'Alpine': '#0093CC',
  'Williams': '#64C4FF', 'Racing Bulls': '#6692FF', 'Haas F1 Team': '#B6BABD',
  'Audi': '#E4002B', 'Cadillac': '#DC143C',
};

const DRIVER_NUMBERS: Record<string, string> = {
  antonelli: '12', russell: '63', leclerc: '16', hamilton: '44',
  norris: '4', piastri: '81', bearman: '87', gasly: '10',
  verstappen: '1', lawson: '40', lindblad: '41', hadjar: '6',
  bortoleto: '5', sainz: '55', ocon: '31', colapinto: '43',
  hulkenberg: '27', albon: '23', bottas: '77', perez: '11',
  alonso: '14', stroll: '18',
};

const DRIVER_NATIONALITY: Record<string, string> = {
  antonelli: 'ITA', russell: 'GBR', leclerc: 'MON', hamilton: 'GBR',
  norris: 'GBR', piastri: 'AUS', bearman: 'GBR', gasly: 'FRA',
  verstappen: 'NED', lawson: 'NZL', lindblad: 'SWE', hadjar: 'FRA',
  bortoleto: 'BRA', sainz: 'ESP', ocon: 'FRA', colapinto: 'ARG',
  hulkenberg: 'GER', albon: 'THA', bottas: 'FIN', perez: 'MEX',
  alonso: 'ESP', stroll: 'CAN',
};

// Fun pop-culture vibes for each driver
const DRIVER_VIBE: Record<string, string> = {
  antonelli: "⚡ The Chosen One",
  russell: "🧠 The Professor",
  leclerc: "🎸 The Pop Star",
  hamilton: "👑 The GOAT",
  norris: "😂 The Gamer King",
  piastri: "🧊 Ice Man 2.0",
  bearman: "🚀 The Rocket",
  gasly: "🌸 Le Mans Man",
  verstappen: "👹 The Machine",
  lawson: "🥝 Kiwi Chaos",
  lindblad: "👶 Gen Alpha",
  hadjar: "🦅 Desert Hawk",
  bortoleto: "🌴 Tropical Thunder",
  sainz: "🐃 Chilli Pepper",
  ocon: "🇫🇷 French Resistance",
  colapinto: "🔥 Pilar's Pride",
  hulkenberg: "💪 The Hulk Returns",
  albon: "🐉 Thai Dragon",
  bottas: "🍄 Valtteri 2.0 (Again)",
  perez: "🌮 Sombrero Samba",
  alonso: "🧙 The Dark Wizard",
  stroll: "💰 Pay Driver Legend",
};

export default function Drivers() {
  const [drivers, setDrivers] = useState<Driver[]>(FALLBACK_DRIVERS);
  const [search, setSearch] = useState('');
  const [teamFilter, setTeamFilter] = useState('All');
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API}/standings/`, { signal: AbortSignal.timeout(6000) })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.drivers?.length) setDrivers(d.drivers); })
      .catch(() => {});
  }, []);

  const teams = ['All', ...Array.from(new Set(FALLBACK_DRIVERS.map(d => d.team)))];

  const filtered = drivers.filter(d => {
    const matchSearch = d.driver_name.toLowerCase().includes(search.toLowerCase());
    const matchTeam = teamFilter === 'All' || d.team === teamFilter;
    return matchSearch && matchTeam;
  });

  const leaderPts = parseFloat(drivers[0]?.points || '1') || 1;

  return (
    <div className="max-w-[1300px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] font-black text-[#E10600] uppercase tracking-[0.4em] mb-1">2026 Formula 1 — 22 Drivers</p>
        <h1 className="text-4xl font-black italic uppercase">Driver Profiles</h1>
        <p className="text-sm text-white/40 font-bold mt-1">The full grid for the current season.</p>
      </div>

      {/* Search + Team Filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1 min-w-[220px]">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search driver..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#E10600]/50 transition-colors"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap bg-white/[0.03] rounded-xl p-1 border border-white/5 overflow-x-auto">
          {teams.map(team => {
            const color = TEAM_COLORS[team] || '#E10600';
            const active = teamFilter === team;
            return (
              <button
                key={team}
                onClick={() => setTeamFilter(team)}
                className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap"
                style={active
                  ? { backgroundColor: team === 'All' ? '#E10600' : color + '33', color: team === 'All' ? '#fff' : color }
                  : { color: 'rgba(255,255,255,0.3)' }
                }
              >
                {team === 'All' ? 'All Teams' : team.replace(' Racing', '').replace(' F1 Team', '')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Driver Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((d, i) => {
          const color = TEAM_COLORS[d.team] || '#fff';
          const num = DRIVER_NUMBERS[d.driver_id] || '??';
          const nat = DRIVER_NATIONALITY[d.driver_id] || '';
          const vibe = DRIVER_VIBE[d.driver_id] || '🏎️ Grid Warrior';
          const pts = parseFloat(d.points);
          const barW = pts > 0 ? Math.max(6, (pts / leaderPts) * 100) : 0;

          return (
            <motion.div
              key={d.driver_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => navigate(`/drivers/${d.driver_id}`)}
              className="relative group cursor-pointer bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-white/[0.15] rounded-2xl overflow-hidden transition-all duration-300"
              style={{ boxShadow: d.position === '1' ? `0 0 30px ${color}18` : undefined }}
            >
              <div className="h-1 w-full" style={{ backgroundColor: color }} />

              <div className="p-5">
                {/* Position + number watermark */}
                <div className="flex items-start justify-between mb-2">
                  <div className="text-6xl font-black italic leading-none opacity-[0.06] select-none" style={{ color }}>
                    {num}
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <span className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest"
                      style={{ backgroundColor: `${color}20`, color }}>
                      P{d.position}
                    </span>
                    <span className="text-[9px] font-bold text-white/25 uppercase tracking-widest">{nat}</span>
                  </div>
                </div>

                {/* Name + team */}
                <p className="text-lg font-black uppercase italic text-white leading-tight group-hover:text-[#E10600] transition-colors -mt-3">
                  {d.driver_name}
                </p>
                <p className="text-[11px] font-bold mt-0.5" style={{ color }}>{d.team}</p>

                {/* Vibe line */}
                <p className="text-[10px] text-white/30 font-bold mt-2 italic">{vibe}</p>

                {/* Points bar */}
                <div className="mt-4">
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-[9px] text-white/25 font-bold uppercase tracking-wider">2026 Pts</span>
                    <span className="text-sm font-black text-white tabular-nums">{d.points}</span>
                  </div>
                  <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barW}%` }}
                      transition={{ delay: i * 0.03 + 0.3, duration: 0.7 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                </div>

                {Number(d.wins) > 0 && (
                  <p className="mt-3 text-[9px] font-black text-[#E10600] uppercase">
                    🏆 {d.wins} {Number(d.wins) === 1 ? 'win' : 'wins'} this season
                  </p>
                )}
              </div>

              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="w-4 h-4 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-20 text-white/30">
          <p className="text-2xl font-black uppercase italic mb-2">No Results</p>
          <p className="text-sm">Try adjusting your search or filter</p>
        </div>
      )}

      <p className="text-[10px] text-white/20 font-bold mt-10 text-center">
        2026 FIA World Championship · 22 drivers · 11 constructors including new entries Cadillac & Audi
      </p>
    </div>
  );
}

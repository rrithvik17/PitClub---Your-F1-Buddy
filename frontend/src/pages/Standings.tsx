import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const API = 'http://localhost:8000';

interface Driver {
  position: string; driver_name: string; team: string;
  points: string; wins: string; driver_id: string;
}

interface Constructor {
  position: string; team_name: string;
  points: string; wins: string; constructor_id: string;
}

// ── Real 2026 standings after 3 rounds (AUS, CHN, JPN) ──────────────────────
const FALLBACK_DRIVERS: Driver[] = [
  { position: '1',  driver_name: 'Kimi Antonelli',    team: 'Mercedes',       points: '72', wins: '2', driver_id: 'antonelli' },
  { position: '2',  driver_name: 'George Russell',    team: 'Mercedes',       points: '63', wins: '1', driver_id: 'russell' },
  { position: '3',  driver_name: 'Charles Leclerc',   team: 'Ferrari',        points: '49', wins: '0', driver_id: 'leclerc' },
  { position: '4',  driver_name: 'Lewis Hamilton',    team: 'Ferrari',        points: '41', wins: '0', driver_id: 'hamilton' },
  { position: '5',  driver_name: 'Lando Norris',      team: 'McLaren',        points: '25', wins: '0', driver_id: 'norris' },
  { position: '6',  driver_name: 'Oscar Piastri',     team: 'McLaren',        points: '21', wins: '0', driver_id: 'piastri' },
  { position: '7',  driver_name: 'Oliver Bearman',    team: 'Haas F1 Team',   points: '17', wins: '0', driver_id: 'bearman' },
  { position: '8',  driver_name: 'Pierre Gasly',      team: 'Alpine',         points: '15', wins: '0', driver_id: 'gasly' },
  { position: '9',  driver_name: 'Max Verstappen',    team: 'Red Bull Racing', points: '12', wins: '0', driver_id: 'verstappen' },
  { position: '10', driver_name: 'Liam Lawson',       team: 'Racing Bulls',   points: '10', wins: '0', driver_id: 'lawson' },
  { position: '11', driver_name: 'Arvid Lindblad',    team: 'Racing Bulls',   points: '4',  wins: '0', driver_id: 'lindblad' },
  { position: '12', driver_name: 'Isack Hadjar',      team: 'Red Bull Racing', points: '4', wins: '0', driver_id: 'hadjar' },
  { position: '13', driver_name: 'Gabriel Bortoleto', team: 'Audi',           points: '2',  wins: '0', driver_id: 'bortoleto' },
  { position: '14', driver_name: 'Carlos Sainz',      team: 'Williams',       points: '2',  wins: '0', driver_id: 'sainz' },
  { position: '15', driver_name: 'Esteban Ocon',      team: 'Haas F1 Team',   points: '1',  wins: '0', driver_id: 'ocon' },
  { position: '16', driver_name: 'Franco Colapinto',  team: 'Alpine',         points: '1',  wins: '0', driver_id: 'colapinto' },
  { position: '17', driver_name: 'Nico Hulkenberg',   team: 'Audi',           points: '0',  wins: '0', driver_id: 'hulkenberg' },
  { position: '18', driver_name: 'Alexander Albon',   team: 'Williams',       points: '0',  wins: '0', driver_id: 'albon' },
  { position: '19', driver_name: 'Valtteri Bottas',   team: 'Cadillac',       points: '0',  wins: '0', driver_id: 'bottas' },
  { position: '20', driver_name: 'Sergio Perez',      team: 'Cadillac',       points: '0',  wins: '0', driver_id: 'perez' },
  { position: '21', driver_name: 'Fernando Alonso',   team: 'Aston Martin',   points: '0',  wins: '0', driver_id: 'alonso' },
  { position: '22', driver_name: 'Lance Stroll',      team: 'Aston Martin',   points: '0',  wins: '0', driver_id: 'stroll' },
];

const FALLBACK_CONSTRUCTORS: Constructor[] = [
  { position: '1',  team_name: 'Mercedes',       points: '135', wins: '3', constructor_id: 'mercedes' },
  { position: '2',  team_name: 'Ferrari',        points: '90',  wins: '0', constructor_id: 'ferrari' },
  { position: '3',  team_name: 'McLaren',        points: '46',  wins: '0', constructor_id: 'mclaren' },
  { position: '4',  team_name: 'Haas F1 Team',  points: '18',  wins: '0', constructor_id: 'haas' },
  { position: '5',  team_name: 'Alpine',         points: '16',  wins: '0', constructor_id: 'alpine' },
  { position: '6',  team_name: 'Red Bull Racing', points: '16', wins: '0', constructor_id: 'red_bull' },
  { position: '7',  team_name: 'Racing Bulls',   points: '14',  wins: '0', constructor_id: 'racing_bulls' },
  { position: '8',  team_name: 'Audi',           points: '2',   wins: '0', constructor_id: 'audi' },
  { position: '9',  team_name: 'Williams',       points: '2',   wins: '0', constructor_id: 'williams' },
  { position: '10', team_name: 'Cadillac',       points: '0',   wins: '0', constructor_id: 'cadillac' },
  { position: '11', team_name: 'Aston Martin',   points: '0',   wins: '0', constructor_id: 'aston_martin' },
];

const TEAM_COLORS: Record<string, string> = {
  'Red Bull Racing': '#3671C6',
  'Ferrari': '#E8002D',
  'McLaren': '#FF8000',
  'Mercedes': '#27F4D2',
  'Aston Martin': '#229971',
  'Alpine': '#0093CC',
  'Williams': '#64C4FF',
  'Racing Bulls': '#6692FF',
  'Haas F1 Team': '#B6BABD',
  'Audi': '#E4002B',
  'Cadillac': '#DC143C',
  'Kick Sauber': '#52E252',
};

const TEAM_SHORT: Record<string, string> = {
  'Red Bull Racing': 'RBR', 'Ferrari': 'FER', 'McLaren': 'MCL',
  'Mercedes': 'MER', 'Aston Martin': 'AMR', 'Alpine': 'ALP', 'Williams': 'WIL',
  'Racing Bulls': 'RB', 'Haas F1 Team': 'HAS', 'Audi': 'AUD', 'Cadillac': 'CAD',
  'Kick Sauber': 'SAU',
};

export default function Standings() {
  const [drivers, setDrivers] = useState<Driver[]>(FALLBACK_DRIVERS);
  const [constructors, setConstructors] = useState<Constructor[]>(FALLBACK_CONSTRUCTORS);
  const [tab, setTab] = useState<'drivers' | 'constructors'>('drivers');

  useEffect(() => {
    fetch(`${API}/standings/`, { signal: AbortSignal.timeout(6000) })
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        if (d?.drivers?.length) setDrivers(d.drivers);
        if (d?.constructors?.length) setConstructors(d.constructors);
      })
      .catch(() => {});
  }, []);

  const leaderPts = drivers[0] ? parseFloat(String(drivers[0].points)) : 1;
  const conLeaderPts = constructors[0] ? parseFloat(String(constructors[0].points)) : 1;

  return (
    <div className="max-w-[1100px] mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="text-[10px] font-black text-[#E10600] uppercase tracking-[0.4em] mb-1">2026 Formula 1</p>
        <h1 className="text-4xl font-black italic uppercase">World Championship</h1>
        <p className="text-sm text-white/40 font-bold mt-1">
          Official Points Standings
          <span className="ml-3 text-[#27F4D2]/60 text-[10px] font-black uppercase tracking-widest">Mercedes Dominance Era Begins?</span>
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-8 bg-white/[0.03] rounded-xl p-1 w-fit border border-white/5">
        {(['drivers', 'constructors'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-6 py-2.5 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all ${
              tab === t ? 'bg-[#E10600] text-white shadow-[0_0_20px_rgba(225,6,0,0.3)]' : 'text-white/40 hover:text-white'
            }`}
          >
            {t === 'drivers' ? 'Drivers' : 'Constructors'}
          </button>
        ))}
      </div>

      {tab === 'drivers' ? (
        <div className="space-y-2">
          {drivers.map((d, i) => {
            const pts = parseFloat(String(d.points));
            const gap = leaderPts - pts;
            const barW = Math.max(4, (pts / leaderPts) * 100);
            const color = TEAM_COLORS[d.team] || '#FFF';
            const isTop3 = i < 3;

            return (
              <motion.div
                key={d.driver_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`relative flex items-center gap-4 px-5 py-4 rounded-xl border transition-all group cursor-default ${
                  isTop3 ? 'bg-white/[0.04] border-white/10' : 'bg-white/[0.02] border-white/[0.04] hover:bg-white/[0.04]'
                }`}
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ backgroundColor: color }} />

                <div className="w-10 shrink-0 text-center">
                  <span className={`text-xl font-black italic ${isTop3 ? 'text-white' : 'text-white/40'}`}>
                    {d.position}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-base font-black uppercase italic text-white leading-none">
                      {d.driver_name}
                    </span>
                    <span
                      className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded"
                      style={{ backgroundColor: `${color}22`, color }}
                    >
                      {TEAM_SHORT[d.team] || d.team.slice(0, 3).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-white/30 font-bold">{d.team}</span>
                    {Number(d.wins) > 0 && (
                      <span className="text-[9px] font-black text-[#E10600] uppercase">{d.wins}W</span>
                    )}
                  </div>
                  <div className="mt-2 h-1 bg-white/5 rounded-full overflow-hidden w-full max-w-[200px]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barW}%` }}
                      transition={{ delay: i * 0.04 + 0.3, duration: 0.6 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                </div>

                {i > 0 && (
                  <div className="shrink-0 text-right mr-4">
                    <p className="text-[9px] text-white/20 font-bold uppercase mb-0.5">Gap</p>
                    <p className="text-[11px] font-black text-white/50">−{gap.toFixed(0)} pts</p>
                  </div>
                )}

                <div className="shrink-0 text-right w-20">
                  <p className="text-[9px] text-white/30 font-bold uppercase mb-0.5">PTS</p>
                  <p className={`text-2xl font-black tabular-nums ${isTop3 ? 'text-white' : 'text-white/60'}`}>
                    {d.points}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {constructors.map((c, i) => {
            const pts = parseFloat(String(c.points));
            const barW = Math.max(4, (pts / conLeaderPts) * 100);
            const color = TEAM_COLORS[c.team_name] || '#FFF';
            const isTop3 = i < 3;

            return (
              <motion.div
                key={c.constructor_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`relative flex items-center gap-6 px-5 py-5 rounded-xl border transition-all ${
                  isTop3 ? 'bg-white/[0.04] border-white/10' : 'bg-white/[0.02] border-white/[0.04]'
                }`}
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ backgroundColor: color }} />

                <div className="w-10 shrink-0 text-center">
                  <span className={`text-xl font-black italic ${isTop3 ? 'text-white' : 'text-white/40'}`}>{c.position}</span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-lg font-black uppercase italic text-white">{c.team_name}</span>
                    {Number(c.wins) > 0 && (
                      <span className="text-[9px] font-black text-[#E10600]">{c.wins} WINS</span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 bg-white/5 rounded-full overflow-hidden w-full max-w-[300px]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barW}%` }}
                      transition={{ delay: i * 0.04 + 0.3, duration: 0.6 }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                </div>

                {i > 0 && (
                  <div className="shrink-0 text-right mr-4">
                    <p className="text-[9px] text-white/20 font-bold uppercase mb-0.5">Behind Leader</p>
                    <p className="text-[11px] font-black text-white/50">−{(conLeaderPts - pts).toFixed(0)} pts</p>
                  </div>
                )}

                <div className="shrink-0 text-right w-20">
                  <p className="text-[9px] text-white/30 font-bold uppercase mb-0.5">PTS</p>
                  <p className={`text-2xl font-black tabular-nums ${isTop3 ? 'text-white' : 'text-white/60'}`}>{c.points}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Source note */}
      <p className="text-[10px] text-white/20 font-bold mt-8 text-center">
        Data reflects official FIA results after Round 3 — Japanese Grand Prix, Suzuka · 2026 Season
      </p>
    </div>
  );
}

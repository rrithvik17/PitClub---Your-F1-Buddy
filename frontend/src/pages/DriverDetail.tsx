import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';

const API = 'http://localhost:8000';

interface Driver {
  position: string;
  driver_name: string;
  team: string;
  points: string;
  wins: string;
  driver_id: string;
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
  antonelli: 'Italy 🇮🇹', russell: 'Great Britain 🇬🇧', leclerc: 'Monaco 🇲🇨', hamilton: 'Great Britain 🇬🇧',
  norris: 'Great Britain 🇬🇧', piastri: 'Australia 🇦🇺', bearman: 'Great Britain 🇬🇧', gasly: 'France 🇫🇷',
  verstappen: 'Netherlands 🇳🇱', lawson: 'New Zealand 🇳🇿', lindblad: 'Sweden 🇸🇪', hadjar: 'France 🇫🇷',
  bortoleto: 'Brazil 🇧🇷', sainz: 'Spain 🇪🇸', ocon: 'France 🇫🇷', colapinto: 'Argentina 🇦🇷',
  hulkenberg: 'Germany 🇩🇪', albon: 'Thailand 🇹🇭', bottas: 'Finland 🇫🇮', perez: 'Mexico 🇲🇽',
  alonso: 'Spain 🇪🇸', stroll: 'Canada 🇨🇦',
};

const DRIVER_VIBE: Record<string, string> = {
  antonelli: "⚡ The Chosen One - Inheriting the Silver Arrows legacy.",
  russell: "🧠 The Professor - Precision engineering in human form.",
  leclerc: "🎸 The Pop Star - Fast, elegant, and the heartbeat of Maranello.",
  hamilton: "👑 The GOAT - Still rewriting the history books in Ferrari red.",
  norris: "😂 The Gamer King - Streaming laps faster than his internet connection.",
  piastri: "🧊 Ice Man 2.0 - Zero emotion, maximum performance.",
  bearman: "🚀 The Rocket - From reserve to rising star in a heartbeat.",
  gasly: "🌸 Le Mans Spirit - Bringing that French flair to every corner.",
  verstappen: "👹 The Machine - A relentless force of nature, win or bust.",
  lawson: "Kiwi Chaos - The pride of New Zealand, fighting for every inch.",
  lindblad: "👶 Gen Alpha Legend - The future is here, and it is very fast.",
  hadjar: "🦅 Desert Hawk - Soaring through the field with Red Bull wings.",
  bortoleto: "🌴 Tropical Thunder - Brazil’s next big hope for the podium.",
  sainz: "🐃 Smooth Operator - Tactical brilliance with a spicy finish.",
  ocon: "🇫🇷 French Resistance - Holding the line with unyielding grit.",
  colapinto: "🔥 Pilar’s Pride - Argentina’s hero making waves in Alpine blue.",
  hulkenberg: "💪 The Hulk - Consistency is his middle name.",
  albon: "🐉 Thai Dragon - Precision and patience from the Williams cockpit.",
  bottas: "🍄 Valtteri 2.0 - Maximum effort, maximum mullet, maximum vibe.",
  perez: "🌮 Minister of Defense - Holding the line for Cadillac.",
  alonso: "🧙 The Dark Wizard - Age is just a number; speed is eternal.",
  stroll: "💰 Precision & Power - Proving the doubters wrong one lap at a time.",
};

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div
      className="bg-white/[0.03] border border-white/[0.06] rounded-xl p-5 text-center"
      style={{ borderColor: `${color}20` }}
    >
      <p className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-1">{label}</p>
      <p className="text-3xl font-black tabular-nums" style={{ color }}>{value}</p>
    </div>
  );
}

export default function DriverDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<Driver[]>(FALLBACK_DRIVERS);

  useEffect(() => {
    fetch(`${API}/standings/`, { signal: AbortSignal.timeout(6000) })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.drivers?.length) setDrivers(d.drivers); })
      .catch(() => {});
  }, []);

  const driver = drivers.find(d => d.driver_id === id);

  if (!driver) {
    return (
      <div className="max-w-[900px] mx-auto px-6 py-20 text-center">
        <p className="text-4xl font-black italic uppercase text-white/20 mb-4">Driver Not Found</p>
        <button
          onClick={() => navigate('/drivers')}
          className="text-sm font-bold text-[#E10600] hover:underline"
        >
          ← Back to Drivers
        </button>
      </div>
    );
  }

  const color = TEAM_COLORS[driver.team] || '#fff';
  const num = DRIVER_NUMBERS[driver.driver_id] || '??';
  const nat = DRIVER_NATIONALITY[driver.driver_id] || '—';
  const vibe = DRIVER_VIBE[driver.driver_id] || '🏎️ Grid Warrior';

  const allPts = drivers.map(d => parseFloat(d.points));
  const maxPts = Math.max(...allPts, 1);
  const pts = parseFloat(driver.points);

  return (
    <div className="max-w-[900px] mx-auto px-6 py-8">
      <button
        onClick={() => navigate('/drivers')}
        className="flex items-center gap-2 text-sm font-bold text-white/40 hover:text-white mb-8 transition-colors group"
      >
        <svg className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        All Drivers
      </button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative rounded-2xl overflow-hidden mb-8 border border-white/[0.08]"
        style={{ boxShadow: `0 0 60px ${color}15` }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{ background: `radial-gradient(ellipse at top right, ${color}, transparent 70%)` }}
        />
        <div className="absolute inset-0 bg-white/[0.02]" />

        <div className="h-1.5 w-full" style={{ backgroundColor: color }} />

        <div className="relative p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
          <div
            className="text-[120px] font-black italic leading-none select-none shrink-0 opacity-[0.08]"
            style={{ color, lineHeight: '0.85' }}
          >
            {num}
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span
                className="text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest"
                style={{ backgroundColor: `${color}25`, color }}
              >
                P{driver.position} — 2026 Season
              </span>
              {Number(driver.wins) > 0 && (
                <span className="text-[9px] font-black text-[#E10600] bg-[#E10600]/10 px-2.5 py-1 rounded-full uppercase tracking-widest">
                  🏆 {driver.wins} {Number(driver.wins) === 1 ? 'Win' : 'Wins'}
                </span>
              )}
            </div>
            <h1 className="text-5xl font-black italic uppercase text-white leading-tight mb-1">
              {driver.driver_name}
            </h1>
            <p className="text-base font-bold" style={{ color }}>{driver.team}</p>
            <p className="text-sm text-white/40 font-bold mt-1">{nat}</p>
            <p className="text-sm text-[#E10600]/80 font-bold italic mt-3">"{vibe}"</p>
          </div>

          <div className="text-right shrink-0">
            <p className="text-[9px] font-black uppercase tracking-widest text-white/30 mb-1">Season Points</p>
            <p className="text-6xl font-black tabular-nums text-white">{driver.points}</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <StatCard label="Car Number" value={`#${num}`} color={color} />
        <StatCard label="Rank" value={driver.position} color={color} />
        <StatCard label="Season Wins" value={driver.wins} color={color} />
        <StatCard label="Nationality" value={nat.split(' ').pop() || ''} color={color} />
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6 mb-6">
        <div className="flex justify-between items-center mb-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-white/40">Championship Progress vs. Leader</p>
          <span className="text-sm font-black text-white tabular-nums">{driver.points} / {maxPts} pts</span>
        </div>
        <div className="h-2.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${(pts / maxPts) * 100}%` }}
            transition={{ delay: 0.4, duration: 0.9 }}
            className="h-full rounded-full"
            style={{ backgroundColor: color, boxShadow: `0 0 12px ${color}80` }}
          />
        </div>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-2xl p-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-white/30 mb-4">Pop Culture Intelligence</p>
        <div className="space-y-4">
            <div className="p-4 bg-white/[0.02] rounded-xl border border-white/5">
                <p className="text-[11px] font-black uppercase text-[#E10600] mb-1">A.I. Personality Profile</p>
                <p className="text-sm text-white/80 leading-relaxed italic">
                    "{vibe}"
                </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-white/[0.02] rounded-xl border border-white/5">
                    <p className="text-[11px] font-black uppercase text-white/30 mb-1">Main Quest</p>
                    <p className="text-sm text-white/70">Securing the 2026 Technical Regulations dominance.</p>
                </div>
                <div className="p-4 bg-white/[0.02] rounded-xl border border-white/5">
                    <p className="text-[11px] font-black uppercase text-white/30 mb-1">Power Level</p>
                    <p className="text-sm text-white/70">Over 9000 (Simulated Monte Carlo Confidence)</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}

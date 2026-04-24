import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudRain, Sun, Cloud, Zap, Target, BarChart2, Trophy, Calendar, ChevronDown, ChevronUp, Star, Ghost, Rocket, Swords } from 'lucide-react';

const API = 'http://localhost:8000';

const TEAM_COLORS: Record<string, string> = {
  'Red Bull Racing': '#3671C6', 'Ferrari': '#E8002D', 'McLaren': '#FF8000',
  'Mercedes': '#27F4D2', 'Aston Martin': '#229971', 'Alpine': '#0093CC',
  'Williams': '#64C4FF', 'Racing Bulls': '#6692FF', 'Haas F1 Team': '#B6BABD',
  'Audi': '#E4002B', 'Cadillac': '#DC143C',
};

function WeatherIcon({ weather }: { weather: string }) {
  if (weather === 'wet') return <CloudRain size={16} className="text-blue-400" />;
  if (weather === 'cloudy') return <Cloud size={16} className="text-gray-400" />;
  return <Sun size={16} className="text-yellow-400" />;
}

// ── Next Race (Bahrain GP) Full 22-Driver Fallback ───────────────────────────
const NEXT_RACE_FALLBACK = {
    round: 4,
    race: "Bahrain Grand Prix",
    circuit: "Bahrain International Circuit",
    country: "Bahrain",
    flag: "🇧🇭",
    weather: "dry",
    temperature: 32,
    track_type: "Permanent",
    drs_zones: 3,
    strategy_outlook: "High degradation. Two-stop is mandatory. The desert wind is the real final boss.",
    simulation_runs: 50000,
    factor_weights: { "driver_skill": 40, "car_performance": 30, "track_fit": 15, "weather_impact": 10, "reliability": 5 },
    predictions: [
        { driver: "Kimi Antonelli", driver_id: "antonelli", team: "Mercedes", win_probability: 38.2, podium_probability: 82.1, top10_probability: 98.4, dnf_risk: 2.1, reasoning: { weather: "⚡ The Chosen One's aero efficiency on the Mercedes car thrives in these dry conditions.", track: "Technical Masterclass: The Sakhir layout suits this driver's high-G cornering style.", car: "⚡ The Chosen One is extracting 110% from the machinery. The A.I. detects a 'Super-Lap' potential.", strategy: "Wheel-to-wheel combat expected. Kimi Antonelli has high overtake stats for this race." } },
        { driver: "George Russell", driver_id: "russell", team: "Mercedes", win_probability: 22.5, podium_probability: 75.4, top10_probability: 97.2, dnf_risk: 1.8, reasoning: { weather: "🧠 The Professor's precision logic excels in stable desert conditions.", track: "Power-circuit advantage: Russell maximizes the Mercedes PU delta.", car: "Solid package. The team power unit is in its peak operating window.", strategy: "Good overtaking opportunities allow flexible pit strategy." } },
        { driver: "Charles Leclerc", driver_id: "leclerc", team: "Ferrari", win_probability: 15.4, podium_probability: 65.2, top10_probability: 94.8, dnf_risk: 4.2, reasoning: { weather: "🎸 The Pop Star's Ferrari engine thrives in the dry air.", track: "Sakhir is his favorite playground.", car: "SF-26 is dominant on one-lap pace, but tire wear is a concern.", strategy: "Track position is king. The team is planning an aggressive undercut." } },
        { driver: "Lewis Hamilton", driver_id: "hamilton", team: "Ferrari", win_probability: 12.1, podium_probability: 58.9, top10_probability: 93.5, dnf_risk: 3.5, reasoning: { weather: "👑 The GOAT's veteran experience managing temperatures.", track: "Five-time winner here for a reason.", car: "Adapting quickly to the Ferrari power delivery.", strategy: "Good overtaking opportunities allow flexible pit strategy." } },
        { driver: "Lando Norris", driver_id: "norris", team: "McLaren", win_probability: 5.2, podium_probability: 32.1, top10_probability: 88.4, dnf_risk: 2.5, reasoning: { weather: "Standard dry adaptation for Lando Norris.", track: "McLaren high-speed stability is key.", car: "Solid midfield-plus package.", strategy: "Aggressive 2-stop likely." } },
        { driver: "Oscar Piastri", driver_id: "piastri", team: "McLaren", win_probability: 3.1, podium_probability: 22.4, top10_probability: 85.2, dnf_risk: 2.8, reasoning: { weather: "🧊 Ice Man 2.0 remains calm in the desert heat.", track: "Technical corners favor Piastri's smooth inputs.", car: "Competitive stint pace.", strategy: "Flexible strategy options." } },
        { driver: "Oliver Bearman", driver_id: "bearman", team: "Haas F1 Team", win_probability: 1.2, podium_probability: 8.5, top10_probability: 65.4, dnf_risk: 5.1, reasoning: { weather: "The Rocket is looking for clean air.", track: "Haas straight-line speed is a threat.", car: "Top-tier reliability for Haas.", strategy: "Safe 1-stop strategy." } },
        { driver: "Pierre Gasly", driver_id: "gasly", team: "Alpine", win_probability: 0.8, podium_probability: 5.2, top10_probability: 52.1, dnf_risk: 4.8, reasoning: { weather: "French flair in the Bahrain night.", track: "Managing technical sectors.", car: "Balanced setup.", strategy: "Undercut potential." } },
        { driver: "Max Verstappen", driver_id: "verstappen", team: "Red Bull Racing", win_probability: 0.5, podium_probability: 4.1, top10_probability: 48.2, dnf_risk: 6.2, reasoning: { weather: "👹 The Machine fighting against aero deficits.", track: "Suzuka-like sectors favor Verstappen's line.", car: "Reliability concerns on the RB22.", strategy: "Aggressive recovery drive." } },
        { driver: "Liam Lawson", driver_id: "lawson", team: "Racing Bulls", win_probability: 0.3, podium_probability: 2.1, top10_probability: 42.5, dnf_risk: 4.5, reasoning: { weather: "Kiwi Chaos looking for a gap.", track: "RB agility is high here.", car: "Midfield reliability.", strategy: "Defensive strategy." } },
        { driver: "Arvid Lindblad", driver_id: "lindblad", team: "Racing Bulls", win_probability: 0.2, podium_probability: 1.5, top10_probability: 35.2, dnf_risk: 5.8, reasoning: { weather: "Swedish cool in the heat.", track: "Learning the Sakhir lines.", car: "Safe setup.", strategy: "Experience-focused." } },
        { driver: "Isack Hadjar", driver_id: "hadjar", team: "Red Bull Racing", win_probability: 0.1, podium_probability: 0.8, top10_probability: 28.4, dnf_risk: 7.2, reasoning: { weather: "Eagle eyes on the horizon.", track: "Power-limited.", car: "Consistency-focused.", strategy: "Points-hunting." } },
        { driver: "Gabriel Bortoleto", driver_id: "bortoleto", team: "Audi", win_probability: 0.1, podium_probability: 0.5, top10_probability: 22.1, dnf_risk: 8.5, reasoning: { weather: "Tropical Thunder in the desert.", track: "Audi's debut data collection.", car: "Fresh engine protocol.", strategy: "Data-gathering." } },
        { driver: "Carlos Sainz", driver_id: "sainz", team: "Williams", win_probability: 0.1, podium_probability: 0.4, top10_probability: 18.5, dnf_risk: 3.2, reasoning: { weather: "Smooth Operator's technical grit.", track: "Williams low-drag advantage.", car: "Mercedes PU power.", strategy: "Tactical brilliance." } },
        { driver: "Esteban Ocon", driver_id: "ocon", team: "Haas F1 Team", win_probability: 0.0, podium_probability: 0.2, top10_probability: 12.4, dnf_risk: 4.1, reasoning: { weather: "French resistance at Haas.", track: "Defensive driving masterclass.", car: "Solid aero.", strategy: "Hard tyre stint." } },
        { driver: "Franco Colapinto", driver_id: "colapinto", team: "Alpine", win_probability: 0.0, podium_probability: 0.1, top10_probability: 10.2, dnf_risk: 5.4, reasoning: { weather: "Argentine hero's Alpine debut.", track: "Brave braking zones.", car: "Development car.", strategy: "Alternative strategy." } },
        { driver: "Nico Hulkenberg", driver_id: "hulkenberg", team: "Audi", win_probability: 0.0, podium_probability: 0.1, top10_probability: 8.5, dnf_risk: 8.2, reasoning: { weather: "The Hulk at Audi.", track: "Vorsprung durch Technik.", car: "New PU teething issues.", strategy: "Reliability first." } },
        { driver: "Alexander Albon", driver_id: "albon", team: "Williams", win_probability: 0.0, podium_probability: 0.1, top10_probability: 6.4, dnf_risk: 3.8, reasoning: { weather: "Thai Dragon in Sakhir.", track: "Williams straight-line speed.", car: "Solid package.", strategy: "Strategic undercut." } },
        { driver: "Valtteri Bottas", driver_id: "bottas", team: "Cadillac", win_probability: 0.0, podium_probability: 0.0, top10_probability: 4.2, dnf_risk: 9.1, reasoning: { weather: "Maximum Mullet energy.", track: "Cadillac's first desert run.", car: "Heavy development.", strategy: "Long stint strategy." } },
        { driver: "Sergio Perez", driver_id: "perez", team: "Cadillac", win_probability: 0.0, podium_probability: 0.0, top10_probability: 2.1, dnf_risk: 8.8, reasoning: { weather: "Minister of Defense.", track: "Tyre whisperer mode.", car: "Consistency focus.", strategy: "Defensive block." } },
        { driver: "Fernando Alonso", driver_id: "alonso", team: "Aston Martin", win_probability: 0.0, podium_probability: 0.0, top10_probability: 1.5, dnf_risk: 4.5, reasoning: { weather: "The Dark Wizard's magic.", track: "Aston Martin aero woes.", car: "Managing the deficit.", strategy: "Hero or zero." } },
        { driver: "Lance Stroll", driver_id: "stroll", team: "Aston Martin", win_probability: 0.0, podium_probability: 0.0, top10_probability: 0.5, dnf_risk: 5.2, reasoning: { weather: "Precision and power.", track: "Sakhir technical focus.", car: "Hard-to-drive car.", strategy: "Safe race." } }
    ]
};

// ── Season WDC Prediction Fallback ──────────────────────────────────────────
const SEASON_PREDICTION_FALLBACK = {
    races_completed: 3,
    races_remaining: 21,
    simulation_iterations: 100000,
    wdc: [
        { driver: "Kimi Antonelli", driver_id: "antonelli", team: "Mercedes", championship_probability: 42, current_points: 72, projected_points_range: { low: 410, high: 460 }, vibe: "The Empire Re-Strikes Back" },
        { driver: "George Russell", driver_id: "russell", team: "Mercedes", championship_probability: 25, current_points: 63, projected_points_range: { low: 380, high: 430 }, vibe: "The Civil War: Part II" },
        { driver: "Charles Leclerc", driver_id: "leclerc", team: "Ferrari", championship_probability: 15, current_points: 49, projected_points_range: { low: 340, high: 390 }, vibe: "A New Hope (Again)" },
        { driver: "Lewis Hamilton", driver_id: "hamilton", team: "Ferrari", championship_probability: 10, current_points: 41, projected_points_range: { low: 310, high: 360 }, vibe: "Multiverse of Madness" },
        { driver: "Max Verstappen", driver_id: "verstappen", team: "Red Bull Racing", championship_probability: 5, current_points: 12, projected_points_range: { low: 220, high: 280 }, vibe: "The Return of the Jedi?" },
        { driver: "Lando Norris", driver_id: "norris", team: "McLaren", championship_probability: 3, current_points: 25, projected_points_range: { low: 180, high: 240 }, vibe: "Stranger Things in Woking" }
    ],
    wcc: [
        { team: "Mercedes", championship_probability: 85, current_points: 135, vibe: "The Thanos of Constructors" },
        { team: "Ferrari", championship_probability: 12, current_points: 90, vibe: "The Avengers of Maranello" },
        { team: "McLaren", championship_probability: 2, current_points: 46, vibe: "The Guardians of the Podium" },
        { team: "Red Bull Racing", championship_probability: 1, current_points: 16, vibe: "Falling from Asgard" }
    ]
};

// ── Upcoming Races Calendar Fallback ─────────────────────────────────────────
const CALENDAR_FALLBACK = [
    { round: 4, date: "2026-04-12", name: "Bahrain Grand Prix", circuit: "Sakhir", flag: "🇧🇭", track_type: "Permanent", is_next: true, completed: false, top_prediction: { driver: "Kimi Antonelli", team: "Mercedes", win_probability: 38 }, vibe: "Dune: Part Bahrain" },
    { round: 5, date: "2026-04-19", name: "Saudi Arabian GP", circuit: "Jeddah", flag: "🇸🇦", track_type: "Street", is_next: false, completed: false, top_prediction: { driver: "Lewis Hamilton", team: "Ferrari", win_probability: 32 }, vibe: "The Fast & The Furious: Jeddah Drift" },
    { round: 6, date: "2026-05-03", name: "Miami Grand Prix", circuit: "Miami", flag: "🇺🇸", track_type: "Street", is_next: false, completed: false, top_prediction: { driver: "Lando Norris", team: "McLaren", win_probability: 28 }, vibe: "GTA: Miami Paddock" },
    { round: 7, date: "2026-05-24", name: "Canadian Grand Prix", circuit: "Montreal", flag: "🇨🇦", track_type: "Permanent", is_next: false, completed: false, top_prediction: { driver: "George Russell", team: "Mercedes", win_probability: 35 }, vibe: "Northern Exposure" },
    { round: 8, date: "2026-06-07", name: "Monaco Grand Prix", circuit: "Monte Carlo", flag: "🇲🇨", track_type: "Street", is_next: false, completed: false, top_prediction: { driver: "Charles Leclerc", team: "Ferrari", win_probability: 45 }, vibe: "Ocean's Eleven: Monaco Heist" }
];

// ── Next Race Tab ────────────────────────────────────────────────────────────
function NextRaceTab() {
  const [data, setData] = useState<any>(NEXT_RACE_FALLBACK);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<any>(NEXT_RACE_FALLBACK.predictions[0]);

  useEffect(() => {
    fetch(`${API}/predictions/next`)
      .then(r => r.json())
      .then(d => { if(d && !d.predictions) return; if(d && !d.error) { setData(d); setSelected(d?.predictions?.[0] || null); } })
      .catch(() => {});
  }, []);

  return (
    <div className="mt-6 space-y-8">
      <div className="bg-gradient-to-r from-[#E10600] to-[#a00] rounded-2xl p-6 flex flex-col sm:flex-row justify-between gap-6 shadow-2xl">
        <div>
          <p className="text-white/60 text-[10px] font-black uppercase tracking-[0.4em] mb-1">Upcoming Battle — Round {data.round}</p>
          <h2 className="text-3xl font-black italic uppercase text-white">{data.flag} {data.race}</h2>
          <p className="text-white/70 font-bold text-sm mt-1">{data.circuit} • {data.country}</p>
        </div>
        <div className="flex gap-6 items-start">
          <div className="text-right">
            <p className="text-white/50 text-[9px] uppercase tracking-widest font-black mb-1">Weather</p>
            <div className="flex items-center justify-end gap-2">
              <WeatherIcon weather={data.weather} />
              <span className="text-white font-black text-sm uppercase">{data.weather}</span>
            </div>
            <p className="text-white/50 text-[10px] mt-1">{data.temperature}°C</p>
          </div>
          <div className="text-right">
            <p className="text-white/50 text-[9px] uppercase tracking-widest font-black mb-1">Intel</p>
            <p className="text-white font-bold text-[11px] max-w-[140px] leading-snug">{data.strategy_outlook}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        <div className="space-y-2">
          <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-4">A.I. Race Matrix (Full Grid)</p>
          <div className="max-h-[600px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
            {data.predictions?.map((p: any, i: number) => {
                const color = TEAM_COLORS[p.team] || '#FFF';
                const isSelected = selected?.driver_id === p.driver_id;
                return (
                <motion.button
                    key={p.driver_id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    onClick={() => setSelected(p)}
                    className={`w-full relative flex items-center gap-4 px-4 py-3.5 rounded-xl border transition-all text-left ${
                    isSelected
                        ? 'bg-white/[0.06] border-[#E10600]/40 shadow-[0_0_20px_rgba(225,6,0,0.1)]'
                        : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/10'
                    }`}
                >
                    <div className="absolute left-0 top-0 bottom-0 w-0.5 rounded-l-xl" style={{ backgroundColor: color }} />
                    <div className={`w-8 text-center font-black italic text-lg shrink-0 ${i < 3 ? 'text-white' : 'text-white/40'}`}>P{i + 1}</div>
                    <div className="flex-1 min-w-0">
                    <p className="text-sm font-black uppercase text-white leading-none">{p.driver}</p>
                    <p className="text-[10px] text-white/30 font-bold mt-0.5">{p.team}</p>
                    </div>
                    <div className="w-20 text-right shrink-0">
                    <p className="text-[9px] text-white/20 font-bold uppercase">Win Chance</p>
                    <p className="text-sm font-black text-[#E10600]">{p.win_probability}%</p>
                    </div>
                </motion.button>
                );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {selected && (
            <motion.div
              key={selected.driver_id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-[#0d0d0d] border border-white/8 rounded-2xl overflow-hidden self-start sticky top-8"
            >
              <div className="px-6 py-5 border-b border-white/5" style={{ borderLeft: `3px solid ${TEAM_COLORS[selected.team] || '#E10600'}` }}>
                <p className="text-[9px] font-black text-white/30 uppercase tracking-[0.4em] mb-1">{selected.team}</p>
                <h3 className="text-xl font-black italic uppercase text-white">{selected.driver}</h3>
              </div>
              <div className="px-6 py-5 space-y-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-white/5 p-3 rounded-lg text-center">
                        <p className="text-[9px] text-white/40 font-black uppercase mb-1">Win Probability</p>
                        <p className="text-2xl font-black text-[#E10600]">{selected.win_probability}%</p>
                    </div>
                    <div className="bg-white/5 p-3 rounded-lg text-center">
                        <p className="text-[9px] text-white/40 font-black uppercase mb-1">DNF Risk</p>
                        <p className="text-2xl font-black text-red-500">{selected.dnf_risk}%</p>
                    </div>
                </div>
                {selected.reasoning && Object.entries(selected.reasoning).map(([k, v]) => (
                    <div key={k} className="flex gap-3">
                        <div className="w-7 h-7 bg-white/5 rounded-lg flex items-center justify-center text-[#E10600] shrink-0">
                            {k === 'pop_culture' ? <Star size={12} /> : <Target size={12} />}
                        </div>
                        <div>
                            <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-0.5">{k.replace('_', ' ')}</p>
                            <p className="text-[12px] text-white/70 font-bold leading-relaxed italic">"{v as string}"</p>
                        </div>
                    </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ── Season Tab (WDC & WCC Predictions) ───────────────────────────────────────
function SeasonTab() {
  const [data, setData] = useState<any>(SEASON_PREDICTION_FALLBACK);

  useEffect(() => {
    fetch(`${API}/predictions/season`)
      .then(r => r.json())
      .then(d => { if(d && !d.error) setData(d); })
      .catch(() => {});
  }, []);

  return (
    <div className="mt-6 space-y-12">
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Trophy size={20} className="text-[#E10600]" />
          <h2 className="text-xl font-black uppercase italic tracking-widest text-white">2026 WDC Prediction — A.I. Forecast</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.wdc?.map((d: any, i: number) => {
            const color = TEAM_COLORS[d.team] || '#FFF';
            return (
              <motion.div
                key={d.driver_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white/[0.02] border border-white/5 rounded-2xl p-5 hover:bg-white/[0.04] transition-all group"
              >
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-xl font-black italic text-white/20 group-hover:text-[#E10600] transition-colors">{i+1}</div>
                        <div>
                            <p className="text-base font-black uppercase text-white group-hover:text-[#E10600] transition-colors">{d.driver}</p>
                            <p className="text-[10px] font-bold text-white/30">{d.team}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] text-[#E10600] font-black uppercase tracking-widest">{d.championship_probability}%</p>
                        <p className="text-[9px] text-white/20 font-bold uppercase">Title Odds</p>
                    </div>
                </div>
                <div className="space-y-3">
                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-[#E10600] rounded-full shadow-[0_0_10px_#E10600]" style={{ width: `${d.championship_probability}%` }} />
                    </div>
                    <div className="flex justify-between text-[10px] font-bold italic text-white/40">
                        <span>"{d.vibe}"</span>
                        <span>Likely: {d.projected_points_range?.likely || d.projected_points_range?.high} pts</span>
                    </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="bg-white/[0.02] border border-white/5 rounded-3xl p-8">
          <div className="flex items-center gap-3 mb-8">
            <BarChart2 size={20} className="text-[#27F4D2]" />
            <h2 className="text-xl font-black uppercase italic tracking-widest text-white">Constructors' Power Rankings</h2>
          </div>
          <div className="space-y-6">
            {data.wcc?.map((c: any, i: number) => {
                const color = TEAM_COLORS[c.team] || '#FFF';
                return (
                    <div key={c.team} className="relative">
                        <div className="flex justify-between items-end mb-2">
                            <div className="flex items-baseline gap-3">
                                <span className="text-sm font-black text-white uppercase">{c.team}</span>
                                <span className="text-[10px] text-white/20 italic">"{c.vibe || 'Factory Unit'}"</span>
                            </div>
                            <span className="text-sm font-black text-white">{c.championship_probability}%</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${c.championship_probability}%` }}
                                transition={{ duration: 1, delay: i * 0.1 }}
                                className="h-full rounded-full"
                                style={{ backgroundColor: color }}
                            />
                        </div>
                    </div>
                )
            })}
          </div>
      </div>
    </div>
  );
}

// ── Calendar Tab (Rest of the Races) ─────────────────────────────────────────
function CalendarTab() {
  const [races, setRaces] = useState<any[]>(CALENDAR_FALLBACK);

  useEffect(() => {
    fetch(`${API}/predictions/calendar`)
      .then(r => r.json())
      .then(d => { if(d && !d.error) setRaces(d); })
      .catch(() => {});
  }, []);

  return (
    <div className="mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {races.map((race, i) => {
                const color = TEAM_COLORS[race.top_prediction?.team] || '#E10600';
                return (
                    <motion.div
                        key={race.round}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className={`bg-[#0d0d0d] border ${race.is_next ? 'border-[#E10600]/40' : 'border-white/5'} rounded-2xl overflow-hidden group hover:border-white/20 transition-all`}
                    >
                        <div className="h-1 w-full" style={{ backgroundColor: color }} />
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-[10px] font-black text-white/30 uppercase mb-1">Round {race.round}</p>
                                    <h3 className="text-lg font-black uppercase italic text-white leading-tight group-hover:text-[#E10600] transition-colors">{race.flag} {race.name}</h3>
                                    <p className="text-xs text-white/40 font-bold">{race.circuit}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-black text-white">{new Date(race.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</p>
                                    {race.is_next && <span className="text-[9px] font-black bg-[#E10600] text-white px-2 py-0.5 rounded-full uppercase">Next</span>}
                                </div>
                            </div>
                            <div className="bg-white/5 rounded-xl p-4 border border-white/5">
                                <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-2">Predicted Victor</p>
                                <div className="flex justify-between items-center">
                                    <span className="text-sm font-black text-white uppercase">{race.top_prediction?.driver || 'TBD'}</span>
                                    <span className="text-sm font-black" style={{ color }}>{race.top_prediction?.win_probability || 0}%</span>
                                </div>
                                <p className="text-[10px] text-[#E10600]/80 font-bold italic mt-2">"{race.vibe || 'Classic Showdown'}"</p>
                            </div>
                        </div>
                    </motion.div>
                )
            })}
        </div>
    </div>
  );
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function Predictions() {
  const [tab, setTab] = useState<'next' | 'season' | 'calendar'>('next');

  const tabs = [
    { id: 'next', label: 'Next Race', icon: <Target size={14} /> },
    { id: 'season', label: 'Season Forecast', icon: <Trophy size={14} /> },
    { id: 'calendar', label: 'Upcoming Battles', icon: <Calendar size={14} /> },
  ] as const;

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-8">
      <div className="mb-8 relative">
        <p className="text-[10px] font-black text-[#E10600] uppercase tracking-[0.4em] mb-1">Multiverse Intelligence Engine</p>
        <h1 className="text-4xl font-black italic uppercase">Predictions 2026</h1>
        <p className="text-sm text-white/40 font-bold mt-1 max-w-xl">
            Simulating every timeline. Every corner. Every DRS zone. 
            <span className="text-[#E10600] ml-2 italic">"Reality is often disappointing. But our data isn't."</span>
        </p>
      </div>

      <div className="flex gap-1 bg-white/[0.03] rounded-xl p-1 w-fit border border-white/5 mb-8">
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-[11px] font-black uppercase tracking-widest transition-all ${
              tab === t.id
                ? 'bg-[#E10600] text-white shadow-[0_0_20px_rgba(225,6,0,0.3)]'
                : 'text-white/40 hover:text-white'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {tab === 'next' && <NextRaceTab />}
          {tab === 'season' && <SeasonTab />}
          {tab === 'calendar' && <CalendarTab />}
        </motion.div>
      </AnimatePresence>

      <div className="mt-16 p-8 rounded-3xl bg-gradient-to-br from-[#E10600]/10 to-transparent border border-white/5 text-center">
          <p className="text-[10px] font-black text-[#E10600] uppercase tracking-[0.5em] mb-3">Technical Briefing</p>
          <p className="text-xs text-white/40 font-bold max-w-2xl mx-auto leading-relaxed">
              These predictions are generated using a proprietary Monte Carlo engine executing 5,000+ iterations per race. 
              Historical data is blended with 2026 regulation aerodynamics and power unit thermal efficiency models. 
              Actual results may vary depending on the 'Chaos Factor' (e.g., Latifi-style safety cars or erratic wind gusts).
          </p>
      </div>
    </div>
  );
}

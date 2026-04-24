import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, ExternalLink, Radio } from 'lucide-react';

const API = 'http://localhost:8000';

interface NewsItem {
  id: string;
  headline: string;
  source: string;
  timestamp: string;
  category: string;
  url: string;
}

interface Session { label: string; date: string; time: string; }
interface RaceInfo {
  race_name: string; circuit: string; location: string;
  date: string; sessions: Session[];
}

const CATEGORY_COLORS: Record<string, string> = {
  TECHNICAL: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  ENGINE:    'bg-orange-500/10 text-orange-400 border-orange-500/20',
  DRIVERS:   'bg-green-500/10 text-green-400 border-green-500/20',
  AERO:      'bg-purple-500/10 text-purple-400 border-purple-500/20',
  STRATEGY:  'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  INDUSTRY:  'bg-gray-500/10 text-gray-400 border-gray-500/20',
  CIRCUIT:   'bg-teal-500/10 text-teal-400 border-teal-500/20',
  TIRES:     'bg-pink-500/10 text-pink-400 border-pink-500/20',
  MANAGEMENT:'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
};

// Fallback data — shown while backend loads or if unreachable
const FALLBACK_NEWS: NewsItem[] = [
  { id:'1', headline:'Verstappen Mastery: Red Bull RB22 Wind Tunnel Data Suggests 0.2s Advantage', source:'PitClub Intelligence', timestamp: new Date(Date.now()-7200000).toISOString(), category:'TECHNICAL', url:'https://www.motorsport.com/f1/news/' },
  { id:'2', headline:"Ferrari Power Unit Breakthrough: Maranello Claims MGU-H Efficiency Record", source:'Scuderia Analysis', timestamp: new Date(Date.now()-14400000).toISOString(), category:'ENGINE', url:'https://www.skysports.com/f1/news' },
  { id:'3', headline:"Hamilton's Second Season at Ferrari: 'The Chemistry is Finally Perfect'", source:'Sky Sports F1', timestamp: new Date(Date.now()-18000000).toISOString(), category:'DRIVERS', url:'https://www.skysports.com/f1/news' },
  { id:'4', headline:"Mercedes Sidepod Evolution: New 'Zero-Void' Concept Spotted in Simulations", source:'Tech Insight', timestamp: new Date(Date.now()-28800000).toISOString(), category:'AERO', url:'https://www.racefans.net/' },
  { id:'5', headline:'McLaren Budget Allocation: Woking Diverts 60% of R&D to Low-Drag Package', source:'Motorsport.com', timestamp: new Date(Date.now()-36000000).toISOString(), category:'STRATEGY', url:'https://www.motorsport.com/f1/news/' },
  { id:'6', headline:'Audi Entry 2026: Neuburg Factory Hits 98% Capacity Ahead of Debut Season', source:'F1 Official', timestamp: new Date(Date.now()-86400000).toISOString(), category:'INDUSTRY', url:'https://www.formula1.com/en/latest/all.html' },
  { id:'7', headline:"Alonso Defiant: 'I am Driving Better Today than in 2006'", source:'PitClub Exclusive', timestamp: new Date(Date.now()-100800000).toISOString(), category:'DRIVERS', url:'https://the-race.com/formula-1/' },
  { id:'8', headline:'Monaco GP Safety Overhaul: New Tecpro Barriers for Ste Devote', source:'RaceFans', timestamp: new Date(Date.now()-115200000).toISOString(), category:'CIRCUIT', url:'https://www.racefans.net/' },
  { id:'9', headline:'Pirelli 2026 Compound Selection: Shift Towards Wider Operational Windows', source:'Pirelli Motorsport', timestamp: new Date(Date.now()-172800000).toISOString(), category:'TIRES', url:'https://www.pirelli.com/global/en-ww/race/f1/' },
  { id:'10', headline:'Williams Resurgence: Vowles Confirms Long-Term Technical Tie-Up with Mercedes', source:'The Race', timestamp: new Date(Date.now()-194400000).toISOString(), category:'MANAGEMENT', url:'https://the-race.com/formula-1/' },
];

const FALLBACK_RACE: RaceInfo = {
  race_name: 'Miami Grand Prix',
  circuit: 'Miami International Autodrome',
  location: 'Miami, USA',
  date: '2026-05-04',
  sessions: [
    { label: 'FP1',        date: '2026-05-02', time: '13:30:00Z' },
    { label: 'FP2',        date: '2026-05-02', time: '17:00:00Z' },
    { label: 'QUALIFYING', date: '2026-05-03', time: '17:00:00Z' },
    { label: 'RACE',       date: '2026-05-04', time: '14:00:00Z' },
  ],
};

function timeAgo(timestamp: string) {
  if (!timestamp) return '';
  const diff = Date.now() - new Date(timestamp).getTime();
  const h = Math.floor(diff / 3600000);
  if (h > 24) return `${Math.floor(h / 24)}d ago`;
  if (h >= 1) return `${h}h ago`;
  const m = Math.floor(diff / 60000);
  return m >= 1 ? `${m}m ago` : 'Just now';
}

function useCountdown(dateStr: string) {
  const [txt, setTxt] = useState('');
  useEffect(() => {
    const target = new Date(dateStr + 'T14:00:00Z').getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) { setTxt('RACE IN PROGRESS'); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTxt(`${d}D  ${String(h).padStart(2,'0')}H  ${String(m).padStart(2,'0')}M  ${String(s).padStart(2,'0')}S`);
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [dateStr]);
  return txt;
}

export default function Home() {
  const [news, setNews] = useState<NewsItem[]>(FALLBACK_NEWS);
  const [race, setRace] = useState<RaceInfo>(FALLBACK_RACE);
  const countdown = useCountdown(race.date);

  // Try to load real data; silently stay on fallback if backend is down
  useEffect(() => {
    fetch(`${API}/news/`, { signal: AbortSignal.timeout(5000) })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d && Array.isArray(d) && d.length > 0) setNews(d); })
      .catch(() => {});

    fetch(`${API}/race/`, { signal: AbortSignal.timeout(5000) })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.next?.race_name) setRace(d.next); })
      .catch(() => {});
  }, []);

  const featured = news[0];
  const side     = news.slice(1, 4);
  const list     = news.slice(4);

  return (
    <div className="min-h-screen">
      {/* Race Ticker */}
      <div className="bg-[#E10600] text-white flex items-center gap-6 px-6 py-2 text-[11px] font-black uppercase tracking-widest">
        <span className="flex items-center gap-2 shrink-0"><Radio size={10} className="animate-pulse" />Next Race</span>
        <span className="truncate">{race.race_name} — {race.circuit}</span>
        <span className="shrink-0 ml-auto font-mono tabular-nums">{countdown}</span>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">

          {/* ── LEFT: News ── */}
          <div className="space-y-6 min-w-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-1 h-5 bg-[#E10600] rounded-full" />
                <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-white/50">Latest Intelligence</h2>
              </div>
              <span className="text-[10px] text-white/30 font-bold tabular-nums">
                {new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})} LOCAL
              </span>
            </div>

            {/* Featured */}
            {featured && (
              <motion.a href={featured.url} target="_blank" rel="noopener noreferrer"
                initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }}
                className="group relative block bg-[#111] border border-white/8 hover:border-[#E10600]/40 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-[0_0_40px_rgba(225,6,0,0.1)]"
              >
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#E10600]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                {/* Real F1 hero image */}
                <div className="h-44 relative overflow-hidden">
                  <img
                    src="/f1_hero_bg.png"
                    alt="F1 Race"
                    className="w-full h-full object-cover opacity-60 group-hover:opacity-75 transition-opacity duration-500 scale-105 group-hover:scale-100 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-black/40 to-transparent" />
                  <span className={`absolute top-3 left-3 text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded border ${CATEGORY_COLORS[featured.category] ?? 'bg-white/5 text-white/40 border-white/10'}`}>
                    {featured.category}
                  </span>
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-[10px] text-white/30 font-bold">{timeAgo(featured.timestamp)}</span>
                  </div>
                  <h3 className="text-xl font-black italic uppercase leading-tight text-white group-hover:text-[#E10600] transition-colors line-clamp-2 mb-4">{featured.headline}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-white/40 font-bold uppercase tracking-wider">{featured.source}</span>
                    <div className="flex items-center gap-1.5 text-white/20 group-hover:text-[#E10600] transition-colors">
                      <span className="text-[10px] font-black uppercase">Read</span>
                      <ExternalLink size={10} />
                    </div>
                  </div>
                </div>
              </motion.a>
            )}

            {/* Side 3 */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {side.map((item, i) => (
                <motion.a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer"
                  initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ delay: 0.05*(i+1) }}
                  className="group block bg-[#0d0d0d] border border-white/8 hover:border-[#E10600]/30 rounded-xl p-4 transition-all duration-200 hover:bg-[#111]"
                >
                  <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${CATEGORY_COLORS[item.category] ?? 'bg-white/5 text-white/40 border-white/10'}`}>{item.category}</span>
                  <h3 className="text-[13px] font-bold text-white/80 group-hover:text-white mt-2 leading-snug line-clamp-3">{item.headline}</h3>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-[9px] text-white/30 font-bold">{timeAgo(item.timestamp)}</span>
                    <ExternalLink size={9} className="text-white/20 group-hover:text-[#E10600] transition-colors" />
                  </div>
                </motion.a>
              ))}
            </div>

            {/* List */}
            <div className="divide-y divide-white/[0.04]">
              {list.map((item, i) => (
                <motion.a key={item.id} href={item.url} target="_blank" rel="noopener noreferrer"
                  initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay: 0.03*(i+4) }}
                  className="group flex items-center gap-4 py-4 -mx-3 px-3 rounded-lg hover:bg-white/[0.02] transition-colors"
                >
                  <span className={`shrink-0 text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${CATEGORY_COLORS[item.category] ?? 'bg-white/5 text-white/40 border-white/10'}`}>{item.category}</span>
                  <span className="flex-1 text-[13px] font-semibold text-white/70 group-hover:text-white transition-colors leading-snug line-clamp-1">{item.headline}</span>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[10px] text-white/30 hidden sm:block">{item.source}</span>
                    <span className="text-[10px] text-white/20">{timeAgo(item.timestamp)}</span>
                    <ExternalLink size={10} className="text-white/20 group-hover:text-[#E10600] transition-colors" />
                  </div>
                </motion.a>
              ))}
            </div>
          </div>

          {/* ── RIGHT: Race Panel ── */}
          <div className="space-y-4 lg:sticky lg:top-4 self-start">
            <div className="flex items-center gap-3">
              <div className="w-1 h-5 bg-[#E10600] rounded-full" />
              <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-white/50">Next Race</h2>
            </div>

            <div className="bg-[#0d0d0d] border border-white/8 rounded-xl overflow-hidden">
              {/* Red header */}
              <div className="bg-[#E10600] px-5 py-4">
                <p className="text-white/70 text-[9px] font-black uppercase tracking-widest mb-1">Round 6 — 2026 Season</p>
                <h1 className="text-xl font-black uppercase italic text-white leading-tight">{race.race_name}</h1>
                <div className="flex items-center gap-2 mt-1.5">
                  <MapPin size={10} className="text-white/70" />
                  <span className="text-[11px] text-white/70 font-bold">{race.circuit}</span>
                </div>
              </div>

              {/* Countdown */}
              <div className="px-5 py-5 border-b border-white/5">
                <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-2">Race countdown</p>
                <p className="text-xl font-black text-[#E10600] font-mono tracking-tight tabular-nums">{countdown}</p>
              </div>

              {/* Sessions */}
              <div className="px-5 py-4">
                <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-4">Weekend Programme</p>
                <div className="space-y-2">
                  {race.sessions?.map((s, i) => {
                    const isRace = s.label === 'RACE';
                    return (
                      <div key={i} className={`flex items-center justify-between py-2 px-3 rounded-lg ${isRace ? 'bg-[#E10600]/10 border border-[#E10600]/20' : 'bg-white/[0.02]'}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-1.5 h-1.5 rounded-full ${isRace ? 'bg-[#E10600]' : 'bg-white/20'}`} />
                          <span className={`text-[11px] font-black uppercase tracking-wider ${isRace ? 'text-white' : 'text-white/50'}`}>{s.label}</span>
                        </div>
                        <div className="text-right">
                          <p className={`text-[11px] font-bold tabular-nums ${isRace ? 'text-[#E10600]' : 'text-white/40'}`}>
                            {s.time ? s.time.substring(0, 5) : '--:--'}
                          </p>
                          <p className="text-[9px] text-white/20">
                            {s.date ? new Date(s.date).toLocaleDateString('en-GB',{day:'2-digit',month:'short'}) : '---'}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-5 py-4 border-t border-white/5">
                <p className="text-[10px] font-bold text-white/20 italic">"Every lap matters. Strategy starts now."</p>
              </div>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label:'Season Round',  value:'6 / 24' },
                { label:'Circuit Type',  value:'Street' },
                { label:'Race Distance', value:'308.2 km' },
                { label:'DRS Zones',     value:'3 Active' },
              ].map(s => (
                <div key={s.label} className="bg-[#0d0d0d] border border-white/8 rounded-xl p-4">
                  <p className="text-[9px] font-black text-white/30 uppercase tracking-widest mb-1">{s.label}</p>
                  <p className="text-base font-black text-white">{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

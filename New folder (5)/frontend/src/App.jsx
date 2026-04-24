import React, { useEffect } from 'react';
import { useRaceStore } from './store/useRaceStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import ControlBar from './components/ControlBar';
import Leaderboard from './components/Leaderboard';
import TrackMap from './components/canvas/TrackMap';
import TelemetryPanel from './components/TelemetryPanel';
import EventFeed from './components/EventFeed';
import RadioPanel from './components/RadioPanel';
import NewsPanel from './components/NewsPanel';
import RaceSelector from './components/RaceSelector';
import GridOverlay from './components/GridOverlay';
import LightsCountdown from './components/LightsCountdown';
import BattleAlert from './components/BattleAlert';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const App = () => {
  const { 
    setTrack, 
    setDriversInfo, 
    updateRaceState, 
    setConnected, 
    setWs,
    currentMode,
    lap,
    totalLaps 
  } = useRaceStore();

  useEffect(() => {
    let ws;
    let reconnectTimer;

    const connect = () => {
      ws = new WebSocket('ws://localhost:8000/ws');
      setWs(ws);
      
      ws.onopen = () => {
        setConnected(true);
        console.log('F1 Stream Linked');
      };
      
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'init') {
          setTrack(data.track);
          setDriversInfo(data.drivers);
        } else {
          updateRaceState(data);
        }
      };
      
      ws.onclose = () => {
        setConnected(false);
        reconnectTimer = setTimeout(connect, 3000);
      };
    };

    connect();
    return () => {
      if (ws) ws.close();
      clearTimeout(reconnectTimer);
    };
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen bg-f1-dark text-white font-f1 overflow-hidden select-none">
      {/* 🏎️ HEADER: Race Info & Selector */}
      <header className="h-20 flex items-center justify-between px-8 bg-white/[0.02] border-b border-white/5 shrink-0 z-20">
        <div className="flex items-center gap-8">
            <RaceSelector />
            <div className="h-8 w-px bg-white/10" />
            <div className="flex flex-col">
                <span className="text-[9px] font-black text-f1-red uppercase tracking-widest">Session Type</span>
                <span className="text-sm font-black uppercase text-white/90">Main Race</span>
            </div>
        </div>

        <div className="flex items-center gap-10">
            <div className="flex flex-col items-center">
                <span className="text-[9px] font-black text-white/30 uppercase tracking-widest">Global Lap</span>
                <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black italic text-f1-red">{lap}</span>
                    <span className="text-sm font-bold text-white/20">/ {totalLaps}</span>
                </div>
            </div>
            <div className={cn(
                "px-3 py-1.5 rounded bg-f1-red flex items-center gap-2",
                currentMode === 'live' ? "animate-pulse" : "bg-blue-600"
            )}>
                <div className="w-1.5 h-1.5 rounded-full bg-white" />
                <span className="text-[10px] font-black uppercase tracking-widest text-white">
                    {currentMode === 'live' ? 'Live Stream' : 'Replay Playback'}
                </span>
            </div>
        </div>
      </header>

      {/* 📊 MAIN AREA */}
      <main className="flex-1 flex overflow-hidden p-6 gap-6 relative">
        <div className="flex-1 flex gap-6 min-w-0">
            {/* Left Column: Leaderboard */}
            <div className="w-[420px] shrink-0">
                <Leaderboard />
            </div>

            {/* Center Column: Track & Context */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
                <div className="flex-1 min-h-0">
                    <TrackMap />
                </div>
                <div className="h-[280px] flex gap-6 shrink-0">
                    <div className="flex-1"><RadioPanel /></div>
                    <div className="w-[320px]"><NewsPanel /></div>
                </div>
            </div>

            {/* Right Column: Telemetry & Events */}
            <div className="w-[400px] shrink-0 flex flex-col gap-6">
                <div className="h-1/2">
                    <TelemetryPanel />
                </div>
                <div className="h-1/2">
                    <EventFeed />
                </div>
            </div>
        </div>

        {/* 🎭 OVERLAYS */}
        <GridOverlay />
        <LightsCountdown />
        <BattleAlert />
      </main>
      
      {/* 🎮 FOOTER: Controls & Ticker */}
      <footer className="shrink-0">
        <ControlBar />
        <div className="h-8 bg-black/40 border-t border-white/5 flex items-center overflow-hidden">
            <div className="flex whitespace-nowrap animate-marquee px-4 gap-12 items-center">
                <div className="flex gap-12 items-center">
                    <span className="text-[9px] font-bold text-f1-red uppercase flex items-center gap-2">🔥 Fastest Lap: VER (1:45.133)</span>
                    <span className="text-[9px] font-bold text-white/40 uppercase flex items-center gap-2">⚪ PIT: PER for HARD set</span>
                    <span className="text-[9px] font-bold text-white/40 uppercase flex items-center gap-2">🔄 STR overtakes MAG for P12</span>
                    <span className="text-[9px] font-bold text-yellow-500 uppercase flex items-center gap-2">⚠️ Local Yellow: Sector 2</span>
                </div>
                <div className="flex gap-12 items-center">
                    <span className="text-[9px] font-bold text-f1-red uppercase flex items-center gap-2">🔥 Fastest Lap: VER (1:45.133)</span>
                    <span className="text-[9px] font-bold text-white/40 uppercase flex items-center gap-2">⚪ PIT: PER for HARD set</span>
                    <span className="text-[9px] font-bold text-white/40 uppercase flex items-center gap-2">🔄 STR overtakes MAG for P12</span>
                    <span className="text-[9px] font-bold text-yellow-500 uppercase flex items-center gap-2">⚠️ Local Yellow: Sector 2</span>
                </div>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;

import { create } from 'zustand';

export const useRaceStore = create((set) => ({
  // Race State
  track: [],
  drivers: {}, // Map driver_id to driver info
  telemetry: [], // Current driver states (array from WS)
  events: [],
  lap: 1,
  totalLaps: 44,
  timestamp: 0,
  trackStatus: 'GREEN',
  currentMode: 'replay',
  raceState: 'WAITING', // WAITING, STARTING, RACING, FINISHED
  lightsCount: 0,
  
  // UI State
  focusedDriverId: 'VER', // Default highlight
  playbackSpeed: 1,
  isConnected: false,
  latency: 0,
  ws: null,
  
  // Actions
  setTrack: (track) => set({ track }),
  setWs: (ws) => set({ ws }),
  
  sendCmd: (cmdObj) => {
    const { ws } = useRaceStore.getState();
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(cmdObj));
    }
  },
  
  setDriversInfo: (driversList) => {
    const driversMap = {};
    driversList.forEach(d => {
      driversMap[d.abbr] = d;
    });
    set({ drivers: driversMap });
  },
  
  updateRaceState: (data) => set((state) => ({
    telemetry: data.drivers || state.telemetry,
    timestamp: data.timestamp || state.timestamp,
    lap: data.lap || state.lap,
    totalLaps: data.total_laps || state.totalLaps,
    currentMode: data.mode || state.currentMode,
    raceState: data.state || state.raceState,
    lightsCount: data.lights_count !== undefined ? data.lights_count : state.lightsCount,
    events: data.events ? [...data.events, ...state.events].slice(0, 50) : state.events,
    trackStatus: data.track_status || 'GREEN'
  })),
  
  setFocusedDriver: (id) => set({ focusedDriverId: id }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  setConnected: (connected) => set({ isConnected: connected }),
  setLatency: (latency) => set({ latency })
}));

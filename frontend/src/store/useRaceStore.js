import { create } from 'zustand';

export const useRaceStore = create((set) => ({
  // Race State
  track: [],
  trackName: 'Neural Circuit',
  trackLength: 0,
  drivers: {}, // Map driver_id to driver info
  telemetry: [], // Current driver states (array from WS)
  events: [],
  lap: 1,
  totalLaps: 44,
  timestamp: 0,
  trackStatus: 'GREEN',
  currentMode: 'replay',
  raceState: 'WAITING', // WAITING, STARTING, RACING, PAUSED, FINISHED
  lightsCount: 0,
  loadingStatus: '',
  isLoading: false,
  
  // UI State
  focusedDriverId: 'VER', // Default highlight
  playbackSpeed: 1,
  isConnected: false,
  latency: 0,
  ws: null,
  
  // Actions
  setTrack: (track) => set({ track }),
  setWs: (ws) => set({ ws }),
  
  connect: () => {
    const { setConnected, setTrack, setDriversInfo, updateRaceState, ws: existingWs } = useRaceStore.getState();
    
    if (existingWs) {
      existingWs.close();
    }

    const host = window.location.hostname || 'localhost';
    const ws = new WebSocket(`ws://${host}:8000/ws`);
    set({ ws });

    ws.onopen = () => setConnected(true);
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'init') {
          set({ 
              track: data.track,
              trackName: data.track_name,
              trackLength: data.track_length,
              isLoading: false,
              loadingStatus: ''
          });
          setDriversInfo(data.drivers);
        } else if (data.type === 'status') {
          set({ 
              loadingStatus: data.message,
              isLoading: data.is_loading
          });
        } else {
          updateRaceState(data);
        }
      } catch (err) {
        console.error("Neural Parse Error:", err);
      }
    };
    ws.onclose = () => {
      setConnected(false);
      setTimeout(() => useRaceStore.getState().connect(), 3000);
    };
  },
  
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
  
  updateRaceState: (data) => set((state) => {
    // Ensure data.drivers is an array before setting telemetry
    const newTelemetry = Array.isArray(data.drivers) ? data.drivers : state.telemetry;
    
    return {
      telemetry: newTelemetry,
      timestamp: data.timestamp || state.timestamp,
      lap: data.lap || state.lap,
      totalLaps: data.total_laps || state.totalLaps,
      currentMode: data.mode || state.currentMode,
      raceState: data.state || state.raceState,
      lightsCount: data.lights_count !== undefined ? data.lights_count : state.lightsCount,
      events: data.events ? [...data.events, ...state.events].slice(0, 50) : state.events,
      trackStatus: data.track_status || 'GREEN'
    };
  }),
  
  setFocusedDriver: (id) => set({ focusedDriverId: id }),
  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),
  setConnected: (connected) => set({ isConnected: connected }),
  setLatency: (latency) => set({ latency })
}));

import time
from backend.engines.base import BaseEngine

class LiveEngine(BaseEngine):
    def __init__(self, processor):
        super().__init__(processor)
        self.mode = "live"
        self.wall_clock_start = 0.0
        self.race_start_offset = 3200.0 # Pin "LIVE" to 53 mins into the race
        self.prev_states = []

    def start(self, initial_offset=0.0):
        # We start from current wall clock time
        self.is_running = True
        self.wall_clock_start = time.time()
        self.prev_states = []
        print(f"Live mode started (emulated). Offset: {self.race_start_offset}s.")

    def get_current_race_time(self):
        if not self.is_running:
            return self.race_start_offset
        elapsed_real = time.time() - self.wall_clock_start
        # Include a simulated 2-5s delay if needed, but 0 here for now
        return self.race_start_offset + elapsed_real

    def step(self):
        race_time = self.get_current_race_time()
        current_states = self.processor.get_driver_state_at_time(race_time)
        new_events = self.processor.detect_events(self.prev_states, current_states)
        self.prev_states = current_states
        
        return {
            "mode": self.mode,
            "timestamp": race_time,
            "lap": int(current_states[0]['lap']) if current_states else 1,
            "total_laps": self.total_laps,
            "drivers": current_states,
            "events": new_events,
            "race_status": "LIVE"
        }

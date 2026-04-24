import time
import asyncio
from processor import RaceProcessor
from data_loader import load_session_data, get_track_layout, get_driver_data

class SimulationEngine:
    def __init__(self, processor: RaceProcessor):
        self.processor = processor
        self.is_running = False
        self.sim_speed = 1.0  # 1.0 means real-time, 10.0 means 10x speed
        self.sim_start_time = 0.0  # Real-world system time when simulation started
        self.race_seconds_offset = 0.0  # How many seconds into the race we are
        self.prev_states = []
        self.current_states = []
        self.all_events = []
        
    def start(self, initial_offset=0.0):
        self.is_running = True
        self.sim_start_time = time.time()
        self.race_seconds_offset = initial_offset
        self.prev_states = []
        print(f"Simulation started at {initial_offset}s offset.")

    def stop(self):
        self.is_running = False

    def get_current_race_time(self):
        """Calculates current race time in seconds based on simulation clock."""
        if not self.is_running:
            return self.race_seconds_offset
            
        elapsed_real = time.time() - self.sim_start_time
        return self.race_seconds_offset + (elapsed_real * self.sim_speed)

    def set_speed(self, speed):
        # We need to capture current race time before changing speed
        now_race_time = self.get_current_race_time()
        self.race_seconds_offset = now_race_time
        self.sim_start_time = time.time()
        self.sim_speed = speed
        print(f"Simulation speed set to {speed}x.")

    def step(self):
        """Processes one simulation 'tick' and returns the latest frame."""
        race_time = self.get_current_race_time()
        
        # Get data from processor
        self.current_states = self.processor.get_driver_state_at_time(race_time)
        
        # Detect new events
        new_events = self.processor.detect_events(self.prev_states, self.current_states)
        for event in new_events:
            event['timestamp'] = race_time
            self.all_events.append(event)
            
        self.prev_states = self.current_states
        
        # Build payload
        payload = {
            "timestamp": race_time,
            "drivers": self.current_states,
            "events": new_events, # Only send NEW events this tick
            "track_status": "GREEN" # Hardcoded for now
        }
        
        return payload

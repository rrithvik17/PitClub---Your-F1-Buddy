import time
from backend.engines.base import BaseEngine

class ReplayEngine(BaseEngine):
    def __init__(self, processor):
        super().__init__(processor)
        self.mode = "replay"
        self.state = "WAITING" # WAITING, STARTING, RACING, PAUSED, FINISHED
        self.sim_speed = 1.0
        self.sim_start_time = 0.0
        self.race_seconds_offset = 0.0
        self.prev_states = []
        self.pre_pause_state = "RACING"

    def start(self, initial_offset=0.0):
        self.is_running = True
        self.race_seconds_offset = initial_offset
        self.prev_states = []
        
        if initial_offset > 0:
            self.state = "RACING"
            self.sim_start_time = time.time()
            print(f"Replay resumed from {initial_offset}s.")
        else:
            self.state = "STARTING"
            self.start_time_real = time.time()
            print("Replay sequence initiated: STARTING")

    def pause(self):
        if self.state in ["RACING", "STARTING"]:
            self.pre_pause_state = self.state
            self.pause_start_time = time.time()
            self.state = "PAUSED"
            print(f"Replay paused from {self.pre_pause_state}.")

    def resume(self):
        if self.state == "PAUSED":
            pause_duration = time.time() - self.pause_start_time
            if self.pre_pause_state == "RACING":
                self.sim_start_time += pause_duration
                self.state = "RACING"
            elif self.pre_pause_state == "STARTING":
                self.start_time_real += pause_duration
                self.state = "STARTING"
            print(f"Replay resumed to {self.state}.")
        elif self.state == "WAITING":
            self.start(initial_offset=0)

    def set_speed(self, speed):
        if self.state == "RACING":
            now_race_time = self.get_current_race_time()
            self.race_seconds_offset = now_race_time
            self.sim_start_time = time.time()
        self.sim_speed = speed
        print(f"Replay speed set to {speed}x.")

    def seek(self, offset):
        self.race_seconds_offset = offset
        self.sim_start_time = time.time()
        if offset > 0:
            self.state = "RACING"
        else:
            self.state = "STARTING"
            self.start_time_real = time.time()
        self.prev_states = []
        print(f"Replay seeking to {offset}s. State: {self.state}")

    def get_current_race_time(self):
        if self.state in ["WAITING", "STARTING", "PAUSED"]:
            if self.state == "PAUSED" and self.pre_pause_state == "RACING":
                 elapsed_real = self.pause_start_time - self.sim_start_time
                 return self.race_seconds_offset + (elapsed_real * self.sim_speed)
            return self.race_seconds_offset if self.state == "PAUSED" else 0.0
            
        if not self.is_running:
            return self.race_seconds_offset
            
        elapsed_real = time.time() - self.sim_start_time
        return self.race_seconds_offset + (elapsed_real * self.sim_speed)

    def step(self):
        # Handle State Transitions
        lights_count = 0
        if self.state == "STARTING":
            elapsed = time.time() - self.start_time_real
            if elapsed >= self.countdown_duration:
                self.state = "RACING"
                self.sim_start_time = time.time()
                print("LIGHTS OUT AND AWAY WE GO!")
            else:
                lights_count = int(elapsed) + 1 # 1 to 5

        race_time = self.get_current_race_time()
        current_states = self.processor.get_driver_state_at_time(race_time)
        
        new_events = []
        if self.state == "RACING":
            new_events = self.processor.detect_events(self.prev_states, current_states)
            self.prev_states = current_states
        
        return {
            "mode": self.mode,
            "state": self.state,
            "lights_count": lights_count,
            "timestamp": race_time,
            "lap": int(current_states[0]['lap']) if current_states else 1,
            "total_laps": self.total_laps,
            "drivers": current_states,
            "events": new_events,
            "race_status": self.state
        }

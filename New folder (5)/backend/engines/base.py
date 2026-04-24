from abc import ABC, abstractmethod
import time
from typing import Dict, List, Optional

class BaseEngine(ABC):
    def __init__(self, processor):
        self.processor = processor
        self.is_running = False
        self.mode = "base"
        self.state = "WAITING" # WAITING, STARTING, RACING, FINISHED
        self.track_length = processor.track_length
        self.total_laps = 44 
        self.start_time_real = 0.0
        self.countdown_duration = 5.0 # Seconds for the red lights

    @abstractmethod
    def start(self, initial_offset: float = 0.0):
        pass

    @abstractmethod
    def step(self) -> Dict:
        pass

    @abstractmethod
    def get_current_race_time(self) -> float:
        pass

    def stop(self):
        self.is_running = False

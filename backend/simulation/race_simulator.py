import random
import numpy as np
from typing import List, Dict

class RaceSimulator:
    def __init__(self, drivers: List[Dict], track_base_time: float = 90.0, laps: int = 50):
        self.drivers = drivers
        self.track_base_time = track_base_time
        self.laps = laps

    def simulate_race(self, weather: str = "dry") -> List[str]:
        """Runs a single race simulation and returns driver IDs in finishing order."""
        race_times = {}
        
        weather_factor = 1.0
        if weather == "wet":
            weather_factor = 1.18 # Increased penalty for rain
        elif weather == "changeable":
            weather_factor = 1.08

        for driver in self.drivers:
            total_time = 0.0
            # Driver/Car static factors
            # skill 0-100 -> delta -1.5 to 0.0 (Higher weight for skill in 2026 regs)
            skill_delta = (driver.get('skill_rating', 75) / 100.0) * -1.5
            # car perf 0-100 -> delta -2.0 to 0.0 (Car is still the king)
            car_delta = (driver.get('car_performance', 75) / 100.0) * -2.0
            
            # Start grid influence: Adding a 'starting position' jitter
            # In a real system we'd use Qualy results, but here we use championship position as a proxy
            grid_penalty = (driver.get('position', 10) - 1) * 0.05
            total_time += grid_penalty

            # Strategy Selection (1-Stop vs 2-Stop)
            # 20% chance for an aggressive 2-stop if driver is in top 10
            is_two_stop = (random.random() < 0.2) if driver.get('position', 10) <= 10 else (random.random() < 0.05)
            pit_stop_time = 22.0 # Standard pit loss
            
            for lap in range(1, self.laps + 1):
                # Tyre degradation model
                if is_two_stop:
                    # Pit at 1/3 and 2/3
                    pit_laps = [self.laps // 3, (self.laps * 2) // 3]
                    laps_since_pit = lap % (self.laps // 3)
                    if lap in pit_laps:
                        total_time += pit_stop_time
                else:
                    # Standard 1-stop at lap 28
                    pit_lap = 28
                    laps_since_pit = lap if lap <= pit_lap else (lap - pit_lap)
                    if lap == pit_lap:
                        total_time += pit_stop_time

                tyre_degr = laps_since_pit * 0.025
                fuel_weight = (self.laps - lap) * 0.012
                
                # Consistency / Randomness
                consistency = driver.get('consistency', 0.9)
                std_dev = (1.15 - consistency) * 0.15 # Tighter spread for higher accuracy
                noise = np.random.normal(0, std_dev)
                
                # Wet skill impact: Rain is the great equalizer
                wet_impact = 0.0
                if weather == "wet":
                    # wet_skill 0-1 -> improves time significantly in rain
                    wet_impact = (1.0 - driver.get('wet_skill', 0.5)) * 1.2
                
                # Dirty Air simulation: Penalty for drivers in the pack
                dirty_air = 0.0
                if driver.get('position', 10) > 3:
                    dirty_air = random.uniform(0.01, 0.05)

                lap_time = (self.track_base_time + skill_delta + car_delta + tyre_degr + fuel_weight + wet_impact + dirty_air) * weather_factor + noise
                
                # Overtaking / Battle impact
                if random.random() < 0.1 * driver.get('overtake_ability', 0.5):
                    lap_time -= 0.15 # Successful move

                total_time += lap_time

            race_times[driver['id']] = total_time

        # Sort by total time (lowest first)
        results = sorted(race_times.items(), key=lambda x: x[1])
        return [r[0] for r in results]

    def run_monte_carlo(self, iterations: int = 1000, weather: str = "dry") -> Dict[str, Dict]:
        """Runs multiple simulations to compute statistical probabilities."""
        win_counts = {d['id']: 0 for d in self.drivers}
        podium_counts = {d['id']: 0 for d in self.drivers}
        top10_counts = {d['id']: 0 for d in self.drivers}

        for _ in range(iterations):
            order = self.simulate_race(weather)
            
            # Winner
            win_counts[order[0]] += 1
            
            # Podium (Top 3)
            for d_id in order[:3]:
                podium_counts[d_id] += 1
                
            # Top 10
            for d_id in order[:10]:
                top10_counts[d_id] += 1

        # Calculate final probabilities
        probabilities = {}
        for d in self.drivers:
            d_id = d['id']
            probabilities[d_id] = {
                "win_probability": win_counts[d_id] / iterations,
                "podium_probability": podium_counts[d_id] / iterations,
                "top10_probability": top10_counts[d_id] / iterations
            }

        return probabilities

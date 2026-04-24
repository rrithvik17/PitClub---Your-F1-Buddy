import numpy as np
import pandas as pd
from scipy.interpolate import interp1d
import random

class RaceProcessor:
    def __init__(self, track_layout, telemetry_data, drivers_info, laps_history=None):
        self.track_df = pd.DataFrame(track_layout)
        self.track_length = self.track_df['Distance'].max()
        self.telemetry = telemetry_data
        self.drivers = {d['abbr']: d for d in drivers_info}
        self.laps_history = laps_history or {}
        
        self.track_x_interp = interp1d(self.track_df['Distance'], self.track_df['X'], kind='linear', fill_value="extrapolate")
        self.track_y_interp = interp1d(self.track_df['Distance'], self.track_df['Y'], kind='linear', fill_value="extrapolate")
        
        self.s1_boundary = self.track_length * 0.33
        self.s2_boundary = self.track_length * 0.66
        
        self.last_positions = {}
        self.ers_state = {abbr: 100.0 for abbr in self.telemetry}
        self.tyre_temp = {abbr: 90.0 for abbr in self.telemetry}
        self.in_pit_status = {abbr: False for abbr in self.telemetry}
        
        # Calculate race start time
        self.race_start = min([tel['Date'].min() for tel in telemetry_data.values()])
        for abbr in self.telemetry:
            df = self.telemetry[abbr]
            df['Seconds'] = (df['Date'] - self.race_start).dt.total_seconds()
            self.telemetry[abbr] = df
            
    def get_driver_state_at_time(self, seconds):
        states = []
        for abbr in self.telemetry:
            df = self.telemetry[abbr]
            idx = np.searchsorted(df['Seconds'], seconds) - 1
            idx = max(0, min(idx, len(df) - 1))
            row = df.iloc[idx]
            
            distance_on_track = row['Distance'] % self.track_length
            x = float(self.track_x_interp(distance_on_track))
            y = float(self.track_y_interp(distance_on_track))
            lap_count = int(row['Distance'] // self.track_length) + 1
            
            # 🔧 HISTORICAL PIT DETECTION
            is_pitting = False
            if abbr in self.laps_history:
                # Check if current time falls within any pit window for this driver
                laps = self.laps_history[abbr]
                # Filter for pits that might be relevant (around current lap)
                mask = (laps['PitInTime_Seconds'] <= seconds + 10) & (laps['PitOutTime_Seconds'] >= seconds - 10)
                pit_windows = laps[mask]
                for _, pit in pit_windows.iterrows():
                    if not pd.isna(pit['PitInTime_Seconds']) and not pd.isna(pit['PitOutTime_Seconds']):
                        if pit['PitInTime_Seconds'] <= seconds <= pit['PitOutTime_Seconds']:
                            is_pitting = True
                            break
            
            self.in_pit_status[abbr] = is_pitting

            # 🔋 SIMULATED TELEMETRY
            throttle = int(row['Throttle'])
            speed = int(row['Speed'])
            brake = bool(row['Brake'] > 0)
            
            ers = self.ers_state[abbr]
            if throttle > 90 and speed > 200: ers = max(0, ers - 0.4)
            elif brake: ers = min(100, ers + 0.7)
            else: ers = min(100, ers + 0.1)
            self.ers_state[abbr] = ers

            temp = self.tyre_temp[abbr]
            if is_pitting: temp = max(80, temp - 0.5)
            elif speed > 150 and throttle > 50: temp = min(115, temp + 0.04)
            else: temp = max(88, temp - 0.02)
            self.tyre_temp[abbr] = temp

            states.append({
                'id': abbr, 'x': x, 'y': y,
                'distance': float(row['Distance']),
                'speed': speed if not is_pitting else min(speed, 80), # Pit speed limit
                'gear': int(row['Gear']),
                'rpm': int(row['RPM']),
                'throttle': throttle,
                'brake': brake,
                'drs': int(row['DRS']),
                'lap': lap_count,
                'sector': 1 if distance_on_track < self.s1_boundary else 2 if distance_on_track < self.s2_boundary else 3,
                'is_battling': False,
                'ers': round(ers, 1),
                'tyre_temp': round(temp, 1),
                'is_pitting': is_pitting
            })
            
        states.sort(key=lambda x: x['distance'], reverse=True)
        
        for i, state in enumerate(states):
            state['position'] = i + 1
            if i == 0:
                state['gap'] = "LEADER"
                state['interval'] = 0.0
            else:
                speed_ms = max(state['speed'] * 0.277778, 10.0)
                dist_gap = states[i-1]['distance'] - state['distance']
                interval = dist_gap / speed_ms
                state['interval'] = float(interval)
                state['gap'] = f"+{interval:.3f}s" if interval < 60 else f"+{int(interval//60)}:{int(interval%60):02d}"
                if interval < 1.0 and not state['is_pitting']:
                    state['is_battling'] = True
                    states[i-1]['is_battling'] = True
                
        return states

    def detect_events(self, prev_states, curr_states):
        events = []
        if not prev_states: return events
        prev_map = {s['id']: s for s in prev_states}
        curr_map = {s['id']: s for s in curr_states}
        
        RADIO_MESSAGES = [
            "Tyres feel okay, let's keep pushing.",
            "Copy that, we're seeing the same on data.",
            "Keep the gap to the car behind.",
            "Watch out for debris in Turn 4.",
            "Understood, strat mode 2 for the exit.",
            "Brakes are getting a bit warm.",
            "Energy recovery is optimal."
        ]

        for abbr, c in curr_map.items():
            p = prev_map.get(abbr)
            if not p: continue
            
            # 🏎️ PIT STOP (High Priority)
            if c['is_pitting'] and not p['is_pitting']:
                events.append({
                    'type': 'PIT', 'priority': 9, 'driver': abbr,
                    'message': f"PIT STOP: {abbr} has entered the pit lane.",
                })
                events.append({
                    'type': 'RADIO', 'priority': 8, 'driver': abbr,
                    'message': f"RADIO [{abbr}]: \"Box, Box. New tyres needed.\"",
                })
            
            # 🏎️ OVERTAKE
            last_pos = self.last_positions.get(abbr)
            if last_pos and c['position'] < last_pos and not c['is_pitting']:
                events.append({
                    'type': 'OVERTAKE', 'priority': 10, 'driver': abbr,
                    'message': f"{abbr} OVERTAKES for P{c['position']}!",
                })
            self.last_positions[abbr] = c['position']

            # 🏁 LAP
            if c['lap'] > p['lap']:
                 events.append({
                    'type': 'LAP', 'priority': 2, 'driver': abbr,
                    'message': f"{abbr} crossed the line for Lap {c['lap']}",
                })
                 if random.random() < 0.2 and not c['is_pitting']:
                     events.append({
                        'type': 'RADIO', 'priority': 5, 'driver': abbr,
                        'message': f"RADIO [{abbr}]: \"{random.choice(RADIO_MESSAGES)}\"",
                     })
                
        return sorted(events, key=lambda x: x['priority'], reverse=True)

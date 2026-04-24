import numpy as np
import pandas as pd
from scipy.interpolate import interp1d

class RaceProcessor:
    def __init__(self, track_layout, telemetry_data, drivers_info):
        self.track_df = pd.DataFrame(track_layout)
        self.track_length = self.track_df['Distance'].max()
        self.telemetry = telemetry_data
        self.drivers = {d['abbr']: d for d in drivers_info}
        
        self.track_x_interp = interp1d(self.track_df['Distance'], self.track_df['X'], kind='linear', fill_value="extrapolate")
        self.track_y_interp = interp1d(self.track_df['Distance'], self.track_df['Y'], kind='linear', fill_value="extrapolate")
        
        self.s1_boundary = 3150.0 
        self.s2_boundary = 5670.0 
        
        self.last_positions = {}
        self.active_battles = set() # Store pairs like ('VER', 'NOR')
        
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
            
            sector = 1
            if distance_on_track > self.s1_boundary: sector = 2
            if distance_on_track > self.s2_boundary: sector = 3
            
            states.append({
                'id': abbr, 'x': x, 'y': y,
                'distance': float(row['Distance']),
                'speed': int(row['Speed']),
                'gear': int(row['Gear']),
                'rpm': int(row['RPM']),
                'throttle': int(row['Throttle']),
                'brake': bool(row['Brake'] > 0),
                'drs': int(row['DRS']),
                'lap': lap_count,
                'sector': sector,
                'is_battling': False
            })
            
        states.sort(key=lambda x: x['distance'], reverse=True)
        
        for i, state in enumerate(states):
            state['position'] = i + 1
            if i == 0:
                state['gap'] = "LEADER"
                state['interval'] = 0.0
            else:
                # ⏱️ TIME-BASED GAP APPROXIMATION
                # Gap (s) = Distance Gap (m) / Speed (m/s)
                # 1 km/h = 0.277778 m/s
                speed_ms = max(state['speed'] * 0.277778, 10.0) # Avoid division by zero
                dist_gap = states[i-1]['distance'] - state['distance']
                interval = dist_gap / speed_ms
                
                state['interval'] = float(interval)
                state['gap'] = f"+{interval:.3f}s" if interval < 60 else f"+{int(interval//60)}:{int(interval%60):02d}"
                
                # ⚔️ BATTLE DETECTION (Gap < 1.0s)
                if interval < 1.0:
                    state['is_battling'] = True
                    states[i-1]['is_battling'] = True
                
        return states

    def detect_events(self, prev_states, curr_states):
        events = []
        if not prev_states: return events
            
        prev_map = {s['id']: s for s in prev_states}
        curr_map = {s['id']: s for s in curr_states}
        
        for abbr, c in curr_map.items():
            p = prev_map.get(abbr)
            if not p: continue
            
            # 🏎️ OVERTAKE (High Priority)
            last_pos = self.last_positions.get(abbr)
            if last_pos and c['position'] < last_pos:
                events.append({
                    'type': 'OVERTAKE',
                    'priority': 10,
                    'driver': abbr,
                    'message': f"{abbr} GAINS POSITION to P{c['position']}",
                })
            
            self.last_positions[abbr] = c['position']

            # ⚔️ BATTLE START (Medium Priority)
            if c['is_battling'] and not p['is_battling']:
                events.append({
                    'type': 'BATTLE',
                    'priority': 7,
                    'driver': abbr,
                    'message': f"BATTLE DETECTED: {abbr} is within DRS range",
                })

            # 🏁 LAP (Low Priority)
            if c['lap'] > p['lap']:
                 events.append({
                    'type': 'LAP',
                    'priority': 2,
                    'driver': abbr,
                    'message': f"{abbr} lap {c['lap']}",
                })
                
        return sorted(events, key=lambda x: x['priority'], reverse=True)

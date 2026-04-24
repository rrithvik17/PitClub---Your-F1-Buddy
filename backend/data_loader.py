import fastf1
import pandas as pd
import os
import json
import numpy as np

# Enable caching
cache_dir = os.path.join(os.getcwd(), 'cache')
if not os.path.exists(cache_dir):
    os.makedirs(cache_dir)
fastf1.Cache.enable_cache(cache_dir)

def get_available_sessions(year=2024):
    """Returns a list of available GPs for a given year."""
    events = fastf1.get_event_list(year)
    return events[['RoundNumber', 'EventName', 'EventDate']].to_dict(orient='records')

def load_session_data(year=2024, gp='Belgium', identifier='R'):
    """Loads F1 session data and returns the session object."""
    print(f"Loading {year} {gp} Grand Prix - {identifier}...")
    session = fastf1.get_session(year, gp, identifier)
    session.load()
    return session

def get_track_layout(session):
    """Extracts track layout X, Y coordinates from the fastest lap."""
    lap = session.laps.pick_fastest()
    tel = lap.get_telemetry()
    
    # We only need X, Y, and Distance for the track map
    track_data = tel[['X', 'Y', 'Distance']].copy()
    
    # Normalize coordinates to a 0-1000 scale for easier frontend rendering
    min_x, max_x = track_data['X'].min(), track_data['X'].max()
    min_y, max_y = track_data['Y'].min(), track_data['Y'].max()
    
    range_x = max_x - min_x
    range_y = max_y - min_y
    scale = 1000 / max(range_x, range_y)
    
    track_data['X'] = (track_data['X'] - min_x) * scale
    track_data['Y'] = (track_data['Y'] - min_y) * scale
    
    track_name = session.event['EventName']
    track_length = round(track_data['Distance'].max() / 1000, 3) # KM
    
    return track_data.to_dict(orient='records'), track_name, track_length

def get_driver_data(session):
    """Extracts driver info, race-wide telemetry, and lap history (for pits/events)."""
    drivers_info = []
    telemetry_data = {}
    laps_history = {}
    
    # Convert all timestamps to total seconds from session start for easier processing
    session_start = session.date
    
    for driver in session.drivers:
        details = session.get_driver(driver)
        abbr = details['Abbreviation']
        
        drivers_info.append({
            'session_key': driver,
            'abbr': abbr,
            'team': details['TeamName'],
            'color': details['TeamColor'],
            'number': details['DriverNumber'],
            'full_name': details['FullName']
        })
        
        # 1. Telemetry
        driver_laps = session.laps.pick_drivers(driver)
        tel = driver_laps.get_telemetry()
        desired_columns = ['Date', 'Distance', 'Speed', 'Gear', 'RPM', 'Throttle', 'Brake', 'DRS', 'X', 'Y', 'Source']
        available_columns = [col for col in desired_columns if col in tel.columns]
        
        tel = tel[available_columns].copy()
        for col in desired_columns:
            if col not in tel.columns:
                tel[col] = 0
                if col == 'Source': tel[col] = 'missing'
        
        telemetry_data[abbr] = tel
        
        # 2. Laps History (Pit stops, Lap times)
        # We store this to detect pit events in the processor
        laps_df = driver_laps[['LapNumber', 'PitInTime', 'PitOutTime', 'Time', 'LapTime']].copy()
        # Convert times to seconds from session start
        for col in ['PitInTime', 'PitOutTime', 'Time']:
            if col in laps_df.columns:
                laps_df[col + '_Seconds'] = (laps_df[col] - pd.Timedelta(0)).dt.total_seconds()
        
        laps_history[abbr] = laps_df

    return drivers_info, telemetry_data, laps_history

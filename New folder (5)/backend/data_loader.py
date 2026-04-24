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
    
    return track_data.to_dict(orient='records'), scale, (min_x, min_y)

def get_driver_data(session):
    """Extracts driver info and race-wide telemetry."""
    drivers_info = []
    telemetry_data = {}
    
    for driver in session.drivers:
        details = session.get_driver(driver)
        drivers_info.append({
            'session_key': driver,
            'abbr': details['Abbreviation'],
            'team': details['TeamName'],
            'color': details['TeamColor'],
            'number': details['DriverNumber'],
            'full_name': details['FullName']
        })
        
        # Get all telemetry for this driver
        # Note: This can be a lot of data, we'll downsample if needed
        tel = session.laps.pick_driver(driver).get_telemetry()
        
        # Define the set of columns we want
        desired_columns = ['Date', 'Distance', 'Speed', 'Gear', 'RPM', 'Throttle', 'Brake', 'DRS', 'X', 'Y', 'Source']
        available_columns = [col for col in desired_columns if col in tel.columns]
        
        # Log if some columns are missing
        missing = set(desired_columns) - set(available_columns)
        if missing:
            print(f"Warning: Driver {details['Abbreviation']} missing columns: {missing}")
            
        # Ensure we have the minimum required
        if 'Distance' not in tel.columns or 'Date' not in tel.columns:
            print(f"Error: Driver {details['Abbreviation']} missing core columns (Distance/Date). Skipping.")
            continue
            
        # Select available columns and fill missing with 0
        tel = tel[available_columns].copy()
        for col in desired_columns:
            if col not in tel.columns:
                tel[col] = 0
                if col == 'Source': tel[col] = 'missing'
                
        telemetry_data[details['Abbreviation']] = tel
        
    return drivers_info, telemetry_data

if __name__ == "__main__":
    session = load_session_data()
    track, scale, offset = get_track_layout(session)
    drivers, telemetry = get_driver_data(session)
    
    print(f"Loaded {len(drivers)} drivers.")
    print(f"Track points: {len(track)}")

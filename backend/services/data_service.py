import requests
import time
import asyncio
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import os
import json

class DataService:
    _instance = None
    _cache = {}
    _cache_expiry = 300 # 5 minutes
    _last_refresh = None
    _base_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    
    # ID Mapping for Ergast -> Internal DB
    # No mapping needed, use Ergast IDs directly
    DRIVER_MAP = {}
    
    TEAM_MAP = {
        "red_bull": "redbull",
        "ferrari": "ferrari",
        "mclaren": "mclaren",
        "mercedes": "mercedes",
        "aston_martin": "astonmartin",
        "alpine": "alpine",
        "williams": "williams",
        "rb": "rb",
        "haas": "haas",
        "sauber": "kick_sauber"
    }

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(DataService, cls).__new__(cls)
        return cls._instance

    @classmethod
    async def refresh_cache(cls):
        """Fetches fresh data from APIs (with Jolpi mirror fallback) and updates the in-memory cache."""
        BASE_URL = "https://api.jolpi.ca/ergast/f1"
        ALT_URL = "https://ergast.com/api/f1"
        
        try:
            # 1. Fetch Drivers (Full Grid)
            try:
                res = requests.get(f"{BASE_URL}/current/drivers.json", timeout=10)
                if res.status_code != 200: raise Exception()
            except:
                res = requests.get(f"{ALT_URL}/current/drivers.json", timeout=10)
            
            if res.status_code == 200:
                data = res.json().get("MRData", {}).get("DriverTable", {}).get("Drivers", [])
                for d in data:
                    # d["driverId"] is already the Ergast ID
                    d["image_url"] = cls.get_driver_image(d["driverId"])
                cls._cache["drivers"] = data

            # 2. Fetch Driver Standings
            try:
                res = requests.get(f"{BASE_URL}/current/driverStandings.json", timeout=10)
                if res.status_code != 200: raise Exception()
            except:
                res = requests.get(f"{ALT_URL}/current/driverStandings.json", timeout=10)
            
            if res.status_code == 200:
                data = res.json().get("MRData", {}).get("StandingsTable", {}).get("StandingsLists", [{}])[0].get("DriverStandings", [])
                for s in data:
                    did = s.get("Driver", {}).get("driverId")
                    s["Driver"]["image_url"] = cls.get_driver_image(did)
                    cid = s.get("Constructors", [{}])[0].get("constructorId")
                    s["Constructors"][0]["constructorId"] = cls.TEAM_MAP.get(cid, cid)
                cls._cache["driver_standings"] = data

            # 3. Fetch Constructor Standings
            try:
                res = requests.get(f"{BASE_URL}/current/constructorStandings.json", timeout=10)
                if res.status_code != 200: raise Exception()
            except:
                res = requests.get(f"{ALT_URL}/current/constructorStandings.json", timeout=10)
            
            if res.status_code == 200:
                data = res.json().get("MRData", {}).get("StandingsTable", {}).get("StandingsLists", [{}])[0].get("ConstructorStandings", [])
                for s in data:
                    cid = s.get("Constructor", {}).get("constructorId")
                    s["Constructor"]["constructorId"] = cls.TEAM_MAP.get(cid, cid)
                cls._cache["constructor_standings"] = data

            # 4. Fetch Race Info (Next & Last)
            for r_type in ["next", "last"]:
                try:
                    res = requests.get(f"{BASE_URL}/current/{r_type}.json", timeout=10)
                    if res.status_code != 200: raise Exception()
                except:
                    res = requests.get(f"{ALT_URL}/current/{r_type}.json", timeout=10)
                
                if res.status_code == 200:
                    cls._cache[r_type] = res.json().get("MRData", {}).get("RaceTable", {}).get("Races", [{}])[0]

            # 5. Fetch Weather (Default to Next Race location if available)
            lat, lon = 26.0325, 50.5106 # Bahrain Default
            next_race = cls._cache.get("next")
            if next_race:
                loc = next_race.get("Circuit", {}).get("Location", {})
                lat, lon = loc.get("lat", lat), loc.get("long", lon)

            try:
                weather_res = requests.get(f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current_weather=true", timeout=10)
                if weather_res.status_code == 200:
                    cls._cache["weather"] = weather_res.json().get("current_weather", {})
            except:
                pass

            cls._last_refresh = datetime.now()
            try:
                p = os.path.join(cls._base_path, "data_service_status.txt")
                with open(p, "w") as f:
                    f.write(f"Last Successful Refresh: {cls._last_refresh}")
            except Exception:
                pass
        except Exception as e:
            p_err = os.path.join(cls._base_path, "data_service_error.log")
            try:
                with open(p_err, "a") as f:
                    f.write(f"[{datetime.now()}] REFRESH ERROR: {str(e)}\n")
            except:
                pass

    @classmethod
    def get_drivers(cls) -> List:
        return cls._cache.get("drivers", [])

    @classmethod
    def get_driver_standings(cls) -> List:
        return cls._cache.get("driver_standings", [])

    @classmethod
    def get_constructor_standings(cls) -> List:
        return cls._cache.get("constructor_standings", [])

    @classmethod
    def get_race_info(cls, r_type: str = "next") -> Dict:
        data = cls._cache.get(r_type, {})
        if not data:
            return {}
            
        # Standardize session timeline
        if r_type == "next":
            sessions = []
            session_keys = {
                "FirstPractice": "FP1",
                "SecondPractice": "FP2",
                "ThirdPractice": "FP3",
                "Qualifying": "QUALIFYING",
                "Sprint": "SPRINT",
                "Race": "RACE"
            }
            
            for key, label in session_keys.items():
                if key in data:
                    s = data[key]
                    sessions.append({
                        "label": label,
                        "date": s.get("date"),
                        "time": s.get("time")
                    })
                elif key == "Race":
                    sessions.append({
                        "label": label,
                        "date": data.get("date"),
                        "time": data.get("time")
                    })
            
            data["sessions"] = sessions
            
        return data

    @classmethod
    def get_weather(cls) -> Dict:
        return cls._cache.get("weather", {
            "temperature": 25.0,
            "weathercode": 0
        })

    @classmethod
    def is_cache_valid(cls) -> bool:
        if not cls._last_refresh:
            return False
        return datetime.now() - cls._last_refresh < timedelta(seconds=cls._cache_expiry)

    @classmethod
    def get_driver_image(cls, driver_id: str) -> str:
        """Returns the local official headshot URL or a standardized fallback silhouette."""
        # Use exact driver_id from Ergast
        return f"/drivers/{driver_id}.png"


    @classmethod
    def get_driver_career_data(cls, driver_id: str) -> Optional[Dict]:
        """Fetches and computes full career statistics with advanced metrics."""
        import statistics
        
        # Check cache first
        cache_key = f"career_{driver_id}"
        if cache_key in cls._cache:
            c_data, timestamp = cls._cache[cache_key]
            if datetime.now() - timestamp < timedelta(hours=24):
                return c_data

        BASE_URL = "https://api.jolpi.ca/ergast/f1"
        ALT_URL = "https://ergast.com/api/f1"
        
        ergast_id = driver_id

        try:
            # 1. Fetch Driver Info
            res = requests.get(f"{BASE_URL}/drivers/{ergast_id}.json", timeout=10)
            if res.status_code != 200: res = requests.get(f"{ALT_URL}/drivers/{ergast_id}.json", timeout=10)
            if res.status_code != 200: return None
            driver_info = res.json().get("MRData", {}).get("DriverTable", {}).get("Drivers", [{}])[0]
            
            # 2. Fetch Results
            res = requests.get(f"{BASE_URL}/drivers/{ergast_id}/results.json?limit=1000", timeout=15)
            if res.status_code != 200: res = requests.get(f"{ALT_URL}/drivers/{ergast_id}/results.json?limit=1000", timeout=15)
            if res.status_code != 200: return None
            results = res.json().get("MRData", {}).get("RaceTable", {}).get("Races", [])
            
            # 3. Compute Stats
            total_races = len(results)
            wins = 0
            podiums = 0
            poles = 0
            total_points = 0.0
            fastest_laps = 0
            positions = []
            recent_positions = []
            recent_points = 0
            teams = set()
            
            # Process results (latest first)
            for i, race in enumerate(reversed(results)):
                res_data = race.get("Results", [{}])[0]
                pos_text = res_data.get("positionText", "")
                pts = float(res_data.get("points", 0))
                
                if pos_text == "1": wins += 1
                try:
                    pos = int(res_data.get("position", 0))
                    if 1 <= pos <= 3: podiums += 1
                    if pos > 0: positions.append(pos)
                    if i < 5: 
                        recent_positions.append(pos)
                        recent_points += pts
                except ValueError:
                    pass
                    
                if res_data.get("grid") == "1": poles += 1
                total_points += pts
                if "FastestLap" in res_data: fastest_laps += 1
                
                constructor = res_data.get("Constructor", {}).get("name")
                if constructor: teams.add(constructor)
            
            # Advanced Calculations
            avg_finish = sum(positions) / len(positions) if positions else 0.0
            consistency_std = statistics.stdev(positions) if len(positions) > 1 else 0.0
            consistency_score = consistency_std # Lower is better based on standard deviation
            
            # Recent Form
            recent_avg = sum(recent_positions) / len(recent_positions) if recent_positions else 0.0

            # 4. Final Data
            career_data = {
                "info": driver_info,
                "image_url": cls.get_driver_image(driver_id),
                "stats": {
                    "total_races": total_races,
                    "wins": wins,
                    "podiums": podiums,
                    "poles": poles,
                    "total_points": round(total_points, 1),
                    "fastest_laps": fastest_laps,
                    "avg_finish": round(avg_finish, 2),
                    "points_per_race": round(total_points / total_races, 2) if total_races > 0 else 0
                },
                "advanced_metrics": {
                    "win_rate": round((wins / total_races * 100), 1) if total_races > 0 else 0,
                    "podium_rate": round((podiums / total_races * 100), 1) if total_races > 0 else 0,
                    "consistency_score": round(consistency_score, 1)
                },
                "recent_form": {
                    "last_5_positions": recent_positions[:5],
                    "avg_finish": round(recent_avg, 1),
                    "points_scored": recent_points
                },
                "teams": sorted(list(teams))
            }
            
            cls._cache[cache_key] = (career_data, datetime.now())
            return career_data
            
        except Exception as e:
            print(f"Error fetching career data for {driver_id}: {e}")
            return None

    @classmethod
    def is_cache_valid(cls) -> bool:
        if not cls._last_refresh:
            return False
        return datetime.now() - cls._last_refresh < timedelta(seconds=cls._cache_expiry)

# Background task runner
async def data_refresh_task():
    service = DataService()
    while True:
        await service.refresh_cache()
        await asyncio.sleep(service._cache_expiry)

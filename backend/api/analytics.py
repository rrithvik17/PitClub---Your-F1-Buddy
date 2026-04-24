from fastapi import APIRouter
from backend.services.data_service import DataService
from backend.simulation.race_simulator import RaceSimulator
from typing import Dict, List
from datetime import datetime

router = APIRouter(prefix="/analytics", tags=["analytics"])

# Team name → constructorId mapping
TEAM_NAME_TO_ID = {
    "Red Bull": "red_bull",
    "Ferrari": "ferrari",
    "McLaren": "mclaren",
    "Mercedes": "mercedes",
    "Aston Martin": "aston_martin",
    "Alpine": "alpine",
    "Williams": "williams",
    "RB": "rb",
    "Haas F1 Team": "haas",
    "Kick Sauber": "sauber",
}


def _get_track_base_time(circuit_id: str) -> float:
    """Returns approximate base lap time (seconds) for known circuits."""
    CIRCUIT_TIMES = {
        "bahrain": 95.5,
        "jeddah": 88.0,
        "albert_park": 80.0,
        "suzuka": 91.0,
        "shanghai": 95.0,
        "miami": 90.0,
        "monaco": 74.5,
        "villeneuve": 74.0,
        "catalunya": 82.0,
        "silverstone": 88.0,
        "hungaroring": 80.0,
        "spa": 106.0,
        "zandvoort": 72.0,
        "monza": 81.5,
        "baku": 103.0,
        "singapore": 95.0,
        "americas": 95.5,
        "rodriguez": 80.0,
        "interlagos": 72.0,
        "las_vegas": 92.0,
        "yas_marina": 84.0,
    }
    for key, t in CIRCUIT_TIMES.items():
        if key in circuit_id.lower():
            return t
    return 90.0


@router.get("/")
def get_analytics() -> Dict:
    """Returns internal engine state: race state, lap performance analysis, and simulation insights."""
    driver_standings = DataService.get_driver_standings()
    constructor_standings = DataService.get_constructor_standings()
    weather_data = DataService.get_weather()
    next_race = DataService.get_race_info("next")
    last_race = DataService.get_race_info("last")

    # === SECTION 1: Race State ===
    circuit_id = next_race.get("Circuit", {}).get("circuitId", "unknown") if next_race else "unknown"
    race_state = {
        "next_race": next_race.get("raceName", "TBD") if next_race else "No data",
        "circuit": next_race.get("Circuit", {}).get("circuitName", "TBD") if next_race else "TBD",
        "circuit_id": circuit_id,
        "race_date": next_race.get("date", "TBD") if next_race else "TBD",
        "round": next_race.get("round", "—") if next_race else "—",
        "last_race": last_race.get("raceName", "TBD") if last_race else "TBD",
        "weather": {
            "temperature_c": weather_data.get("temperature", "N/A"),
            "windspeed_kmh": weather_data.get("windspeed", "N/A"),
            "code": weather_data.get("weathercode", 0),
            "condition": (
                "Wet" if weather_data.get("weathercode", 0) >= 51
                else "Overcast" if weather_data.get("weathercode", 0) >= 2
                else "Dry"
            ),
        },
        "data_fresh": DataService.is_cache_valid(),
    }

    # === SECTION 2: Lap Performance Analysis ===
    # Build constructor performance map
    constructor_perf: Dict[str, float] = {}
    for i, team in enumerate(constructor_standings):
        c = team.get("Constructor", {})
        cid = c.get("constructorId", "unknown")
        total = len(constructor_standings) or 10
        perf = max(55.0, 90.0 - (i / total) * 35.0)
        constructor_perf[cid] = perf

    track_base = _get_track_base_time(circuit_id)
    lap_analysis: List[Dict] = []

    for standing in driver_standings:
        d = standing.get("Driver", {})
        constructors = standing.get("Constructors", [{}])
        team_name = constructors[0].get("name", "Unknown") if constructors else "Unknown"
        team_id = TEAM_NAME_TO_ID.get(team_name, "unknown")
        driver_name = f"{d.get('givenName', '')} {d.get('familyName', '')}".strip()

        try:
            position = int(standing.get("position", 20))
        except:
            position = 20

        total = len(driver_standings) or 20
        skill = max(60.0, 96.0 - ((position - 1) / (total - 1)) * 36.0)
        consistency = max(0.75, 0.97 - ((position - 1) / (total - 1)) * 0.22)
        car_perf = constructor_perf.get(team_id, 70.0)

        # Simulate lap time model (same as RaceSimulator math)
        skill_delta = (skill / 100.0) * -1.0
        car_delta = (car_perf / 100.0) * -1.2
        base_lap = track_base + skill_delta + car_delta

        # Tire degradation rate: lap 1 baseline + 0.02s/lap
        # At lap 25 (post-pit): degradation resets
        deg_rate = 0.02  # seconds per lap (linear)
        avg_deg_per_stint = deg_rate * 25 / 2  # avg degradation over a 25-lap stint

        # Fuel-adjusted pace: ~0.015s/lap improvement as fuel burns
        fuel_adj = -(57 / 2) * 0.015  # average fuel effect across 57 laps

        adjusted_pace = base_lap + avg_deg_per_stint + fuel_adj

        # Variance — consistency score
        lap_std_dev = round((1.1 - consistency) * 0.2, 4)

        lap_analysis.append({
            "driver": driver_name,
            "team": team_name,
            "position": position,
            "base_lap_time_s": round(base_lap, 3),
            "fuel_adjusted_pace_s": round(adjusted_pace, 3),
            "avg_tire_degradation_per_lap_s": deg_rate,
            "lap_time_std_dev_s": lap_std_dev,
            "car_performance_score": round(car_perf, 1),
            "driver_skill_score": round(skill, 1),
        })

    # Sort by base lap time ascending (fastest first)
    lap_analysis.sort(key=lambda x: x["base_lap_time_s"])

    # === SECTION 3: Engine Insights ===
    engine_insights = {
        "simulator": "Monte Carlo Race Simulator v2",
        "simulation_iterations": 1000,
        "laps_per_simulation": 57,
        "track_base_lap_time_s": track_base,
        "tire_degradation_model": "Linear — 0.02s per lap, resets at pit stop (lap 25)",
        "fuel_load_model": "Linear — 0.015s/lap improvement as fuel burns off",
        "weather_model": {
            "dry": "No adjustment",
            "cloudy": "5% lap time increase",
            "wet": "15% lap time increase + wet_skill modifier",
        },
        "noise_model": "Normal distribution (mean=0, std=(1.1-consistency)*0.2)",
        "data_sources": ["Ergast API — Driver Standings", "Ergast API — Constructor Standings", "Open-Meteo Weather API"],
        "cache_ttl_seconds": 300,
        "generated_at": datetime.now().isoformat(),
    }

    return {
        "race_state": race_state,
        "lap_analysis": lap_analysis,
        "engine_insights": engine_insights,
    }

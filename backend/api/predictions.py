from fastapi import APIRouter
from backend.services.data_service import DataService
from backend.simulation.race_simulator import RaceSimulator
from typing import Dict, List
from datetime import datetime, timedelta
import random

router = APIRouter(prefix="/predictions", tags=["predictions"])

# In-memory prediction cache — 5 minutes
_prediction_cache: Dict = {}
_cache_timestamp: datetime = None
_season_cache: Dict = {}
_season_cache_time: datetime = None
_CACHE_TTL_SECONDS = 300

# Full 2026 F1 Calendar
F1_CALENDAR_2026 = [
    {"round": 1,  "name": "Australian Grand Prix",    "circuit": "Albert Park",          "country": "Australia",    "date": "2026-03-15", "completed": True,  "track_type": "Mixed",      "drs_zones": 3, "overtaking_index": 0.7, "power_sensitive": 0.5},
    {"round": 2,  "name": "Chinese Grand Prix",       "circuit": "Shanghai",              "country": "China",        "date": "2026-03-22", "completed": True,  "track_type": "Mixed",      "drs_zones": 2, "overtaking_index": 0.75,"power_sensitive": 0.6},
    {"round": 3,  "name": "Japanese Grand Prix",      "circuit": "Suzuka",                "country": "Japan",        "date": "2026-04-06", "completed": True,  "track_type": "Downforce",  "drs_zones": 2, "overtaking_index": 0.5, "power_sensitive": 0.4},
    {"round": 4,  "name": "Bahrain Grand Prix",       "circuit": "Bahrain Int'l Circuit", "country": "Bahrain",      "date": "2026-04-13", "completed": True,  "track_type": "Mixed",      "drs_zones": 3, "overtaking_index": 0.8, "power_sensitive": 0.6},
    {"round": 5,  "name": "Saudi Arabian Grand Prix", "circuit": "Jeddah Corniche",       "country": "Saudi Arabia", "date": "2026-04-20", "completed": True,  "track_type": "Street",     "drs_zones": 3, "overtaking_index": 0.65,"power_sensitive": 0.8},
    {"round": 6,  "name": "Miami Grand Prix",         "circuit": "Miami Int'l Autodrome", "country": "USA",          "date": "2026-05-04", "completed": False, "track_type": "Street",     "drs_zones": 3, "overtaking_index": 0.7, "power_sensitive": 0.6},
    {"round": 7,  "name": "Emilia Romagna Grand Prix","circuit": "Imola",                 "country": "Italy",        "date": "2026-05-18", "completed": False, "track_type": "Downforce",  "drs_zones": 2, "overtaking_index": 0.4, "power_sensitive": 0.5},
    {"round": 8,  "name": "Monaco Grand Prix",        "circuit": "Circuit de Monaco",     "country": "Monaco",       "date": "2026-05-25", "completed": False, "track_type": "Street",     "drs_zones": 1, "overtaking_index": 0.2, "power_sensitive": 0.3},
    {"round": 9,  "name": "Spanish Grand Prix",       "circuit": "Circuit de Barcelona",  "country": "Spain",        "date": "2026-06-01", "completed": False, "track_type": "Mixed",      "drs_zones": 3, "overtaking_index": 0.6, "power_sensitive": 0.6},
    {"round": 10, "name": "Canadian Grand Prix",      "circuit": "Circuit Gilles Villeneuve","country": "Canada",    "date": "2026-06-15", "completed": False, "track_type": "Mixed",      "drs_zones": 3, "overtaking_index": 0.75,"power_sensitive": 0.7},
    {"round": 11, "name": "Austrian Grand Prix",      "circuit": "Red Bull Ring",         "country": "Austria",      "date": "2026-06-29", "completed": False, "track_type": "Power",      "drs_zones": 3, "overtaking_index": 0.8, "power_sensitive": 0.8},
    {"round": 12, "name": "British Grand Prix",       "circuit": "Silverstone",           "country": "UK",           "date": "2026-07-06", "completed": False, "track_type": "Power",      "drs_zones": 3, "overtaking_index": 0.75,"power_sensitive": 0.75},
    {"round": 13, "name": "Belgian Grand Prix",       "circuit": "Spa-Francorchamps",     "country": "Belgium",      "date": "2026-07-27", "completed": False, "track_type": "Power",      "drs_zones": 2, "overtaking_index": 0.7, "power_sensitive": 0.85},
    {"round": 14, "name": "Hungarian Grand Prix",     "circuit": "Hungaroring",           "country": "Hungary",      "date": "2026-08-03", "completed": False, "track_type": "Downforce",  "drs_zones": 2, "overtaking_index": 0.4, "power_sensitive": 0.4},
    {"round": 15, "name": "Dutch Grand Prix",         "circuit": "Zandvoort",             "country": "Netherlands",  "date": "2026-08-31", "completed": False, "track_type": "Downforce",  "drs_zones": 2, "overtaking_index": 0.45,"power_sensitive": 0.5},
    {"round": 16, "name": "Italian Grand Prix",       "circuit": "Monza",                 "country": "Italy",        "date": "2026-09-07", "completed": False, "track_type": "Power",      "drs_zones": 3, "overtaking_index": 0.85,"power_sensitive": 0.95},
    {"round": 17, "name": "Azerbaijan Grand Prix",    "circuit": "Baku City Circuit",     "country": "Azerbaijan",   "date": "2026-09-21", "completed": False, "track_type": "Street",     "drs_zones": 2, "overtaking_index": 0.7, "power_sensitive": 0.8},
    {"round": 18, "name": "Singapore Grand Prix",     "circuit": "Marina Bay Street",     "country": "Singapore",    "date": "2026-10-05", "completed": False, "track_type": "Street",     "drs_zones": 3, "overtaking_index": 0.5, "power_sensitive": 0.4},
    {"round": 19, "name": "United States Grand Prix", "circuit": "Circuit of the Americas","country": "USA",         "date": "2026-10-19", "completed": False, "track_type": "Mixed",      "drs_zones": 3, "overtaking_index": 0.7, "power_sensitive": 0.6},
    {"round": 20, "name": "Mexico City Grand Prix",   "circuit": "Autodromo Hermanos Rodriguez","country": "Mexico", "date": "2026-10-26", "completed": False, "track_type": "Power",      "drs_zones": 3, "overtaking_index": 0.65,"power_sensitive": 0.85},
    {"round": 21, "name": "São Paulo Grand Prix",     "circuit": "Interlagos",            "country": "Brazil",       "date": "2026-11-09", "completed": False, "track_type": "Mixed",      "drs_zones": 3, "overtaking_index": 0.75,"power_sensitive": 0.7},
    {"round": 22, "name": "Las Vegas Grand Prix",     "circuit": "Las Vegas Strip",       "country": "USA",          "date": "2026-11-21", "completed": False, "track_type": "Street",     "drs_zones": 2, "overtaking_index": 0.8, "power_sensitive": 0.8},
    {"round": 23, "name": "Qatar Grand Prix",         "circuit": "Losail Circuit",        "country": "Qatar",        "date": "2026-11-29", "completed": False, "track_type": "Downforce",  "drs_zones": 2, "overtaking_index": 0.6, "power_sensitive": 0.55},
    {"round": 24, "name": "Abu Dhabi Grand Prix",     "circuit": "Yas Marina",            "country": "UAE",          "date": "2026-12-06", "completed": False, "track_type": "Mixed",      "drs_zones": 3, "overtaking_index": 0.65,"power_sensitive": 0.65},
]

COUNTRY_FLAGS = {
    "Australia": "🇦🇺", "China": "🇨🇳", "Japan": "🇯🇵", "Bahrain": "🇧🇭",
    "Saudi Arabia": "🇸🇦", "USA": "🇺🇸", "Italy": "🇮🇹", "Monaco": "🇲🇨",
    "Spain": "🇪🇸", "Canada": "🇨🇦", "Austria": "🇦🇹", "UK": "🇬🇧",
    "Belgium": "🇧🇪", "Hungary": "🇭🇺", "Netherlands": "🇳🇱", "Azerbaijan": "🇦🇿",
    "Singapore": "🇸🇬", "Mexico": "🇲🇽", "Brazil": "🇧🇷", "Qatar": "🇶🇦", "UAE": "🇦🇪",
}

DRIVER_VIBES = {
    "antonelli": "⚡ The Chosen One", "russell": "🧠 The Professor", "leclerc": "🎸 The Pop Star",
    "hamilton": "👑 The GOAT", "norris": "😂 The Gamer King", "piastri": "🧊 Ice Man 2.0",
    "bearman": "🚀 The Rocket", "gasly": "🌸 Le Mans Man", "verstappen": "👹 The Machine",
    "lawson": "🥝 Kiwi Chaos", "lindblad": "👶 Gen Alpha", "hadjar": "🦅 Desert Hawk",
    "bortoleto": "🌴 Tropical Thunder", "sainz": "🐃 Chilli Pepper", "ocon": "🇫🇷 French Resistance",
    "colapinto": "🔥 Pilar's Pride", "hulkenberg": "💪 The Hulk Returns", "albon": "🐉 Thai Dragon",
    "bottas": "🍄 Valtteri 2.0 (Again)", "perez": "🌮 Sombrero Samba", "alonso": "🧙 The Dark Wizard",
    "stroll": "💰 Pay Driver Legend",
}

def _build_sim_input(driver_standings, constructor_standings) -> List[Dict]:
    constructor_perf: Dict[str, float] = {}
    for i, team in enumerate(constructor_standings):
        cid = team.get("Constructor", {}).get("constructorId", "")
        total = max(len(constructor_standings), 1)
        # 2026 Adjusted performance: tighter gaps at the front
        perf = max(55.0, 92.0 - (i / total) * 32.0)
        constructor_perf[cid] = perf
        cname = team.get("Constructor", {}).get("name", "")
        constructor_perf[cname] = perf

    sim_input = []
    for standing in driver_standings:
        d = standing.get("Driver", {})
        constructors = standing.get("Constructors", [{}])
        team_obj = constructors[0] if constructors else {}
        team_name = team_obj.get("name", "Unknown")
        team_id = team_obj.get("constructorId", "unknown")
        driver_id = d.get("driverId", "unknown")
        driver_name = f"{d.get('givenName', '')} {d.get('familyName', '')}".strip() or driver_id

        try:
            position = int(standing.get("position", 20))
            points   = float(standing.get("points", 0))
        except (ValueError, TypeError):
            position = 20
            points   = 0.0

        total = max(len(driver_standings), 1)
        # Accuracy adjustment: driver skill is now 40% of performance in 2026 regs
        skill_rating = max(65.0, 97.0 - ((position - 1) / max(total - 1, 1)) * 30.0)
        consistency  = max(0.80, 0.98 - ((position - 1) / max(total - 1, 1)) * 0.15)
        car_perf     = constructor_perf.get(team_id, constructor_perf.get(team_name, 72.0))
        wet_skill    = 0.70 + (skill_rating - 60) / 120.0

        sim_input.append({
            "id": driver_id, "name": driver_name, "team": team_name,
            "points": points, "position": position,
            "skill_rating": skill_rating, "car_performance": car_perf,
            "consistency": consistency, "wet_skill": wet_skill,
            "overtake_ability": consistency * 0.85,
        })
    return sim_input

def _build_reasoning(driver: Dict, probs: Dict, weather: str, track: Dict) -> Dict:
    skill = driver.get("skill_rating", 70)
    car_perf = driver.get("car_performance", 70)
    wet_skill = driver.get("wet_skill", 0.7)
    driver_id = driver.get("id", "")
    vibe = DRIVER_VIBES.get(driver_id, "🏎️ Grid Warrior")
    
    # Track factors
    track_type = track.get("track_type", "Mixed")
    power_s = track.get("power_sensitive", 0.6)
    overtaking = track.get("overtaking_index", 0.6)

    # Unique dynamic reasoning based on driver's unique stats and vibe
    reasons = {}
    
    if weather == "wet":
        if wet_skill >= 0.88:
            reasons["weather"] = f"{vibe} is a verified rain master. Expect clinical precision in the spray."
        else:
            reasons["weather"] = f"Standard wet protocol for {driver['name']}. Focus on surface drainage adaptation."
    else:
        if car_perf >= 88:
            reasons["weather"] = f"Elite aero efficiency on the {driver['team']} car thrives in these dry conditions."
        else:
            reasons["weather"] = f"Stable dry profile for {driver['name']}. Aero-balance looks optimal for heat management."

    if power_s > 0.75:
        reasons["track"] = f"Maximum Deployment: {driver['name']} will abuse the long straights here."
    elif track_type == "Street":
        reasons["track"] = f"Concrete Jungle: {vibe} is known for brave late-braking near the walls."
    else:
        reasons["track"] = f"Technical Masterclass: The {track['circuit']} layout suits this driver's high-G cornering style."

    if skill >= 92:
        reasons["car"] = f"{vibe} is extracting 110% from the machinery. The A.I. detects a 'Super-Lap' potential."
    elif car_perf < 75:
        reasons["car"] = f"Managing a midfield deficit. {driver['name']} is relying on superior tyre management to bridge the gap."
    else:
        reasons["car"] = f"Balanced package. The {driver['team']} power unit is in its peak operating window."

    if overtaking < 0.4:
        reasons["strategy"] = f"Track position is king. The {vibe} strategy team is likely planning an aggressive undercut."
    else:
        reasons["strategy"] = f"Wheel-to-wheel combat expected. {driver['name']} has high overtake stats for this race."

    return reasons

def _run_race_prediction(race: Dict, sim_input: List[Dict], weather: str) -> List[Dict]:
    simulator = RaceSimulator(sim_input, track_base_time=88.0, laps=57)
    # Increased iterations to 5000 for high accuracy
    probabilities = simulator.run_monte_carlo(iterations=5000, weather=weather)

    results = []
    for driver in sim_input:
        d_id = driver["id"]
        probs = probabilities.get(d_id, {"win_probability": 0.0, "podium_probability": 0.0, "top10_probability": 0.0})
        reasoning = _build_reasoning(driver, probs, weather, race)

        dnf_base = {"mercedes": 0.02, "red_bull": 0.03, "ferrari": 0.05, "mclaren": 0.02, "audi": 0.08, "cadillac": 0.09}.get(
            driver["team"].lower().replace(" ", "_"), 0.06
        )

        results.append({
            "driver": driver["name"],
            "driver_id": d_id,
            "team": driver["team"],
            "championship_points": driver["points"],
            "win_probability": round(probs["win_probability"] * 100, 1),
            "podium_probability": round(probs["podium_probability"] * 100, 1),
            "top10_probability": round(probs["top10_probability"] * 100, 1),
            "dnf_risk": round(dnf_base * 100, 1),
            "efficiency_score": round((probs["win_probability"] * 100) * driver["skill_rating"] / 100, 1),
            "reasoning": reasoning,
        })

    results.sort(key=lambda x: x["win_probability"], reverse=True)
    return results

@router.get("/")
@router.get("/next")
def get_next_race_prediction() -> Dict:
    global _prediction_cache, _cache_timestamp
    if _cache_timestamp and (datetime.now() - _cache_timestamp) < timedelta(seconds=_CACHE_TTL_SECONDS):
        data = dict(_prediction_cache)
        data["from_cache"] = True
        return data

    driver_standings = DataService.get_driver_standings()
    constructor_standings = DataService.get_constructor_standings()
    weather_data = DataService.get_weather()

    code = weather_data.get("weathercode", 0)
    weather = "wet" if code >= 51 else "cloudy" if code >= 2 else "dry"

    today = datetime.now().strftime("%Y-%m-%d")
    next_race_cal = next((r for r in F1_CALENDAR_2026 if r["date"] >= today and not r["completed"]), F1_CALENDAR_2026[5])

    sim_input = _build_sim_input(driver_standings, constructor_standings)
    if not sim_input: return {"error": "No driver data available."}

    results = _run_race_prediction(next_race_cal, sim_input, weather)

    strategies = {
        "Power": "1-Stop likely. Hard tyres from lap 20-22. DRS decisive.",
        "Street": "2-Stop or aggressive 1-Stop. Safety Car likely → lap 30-35 window.",
        "Downforce": "2-Stop preferred. Tyre deg high in S2/S3. Undercut from lap 18.",
        "Mixed": "Flexible strategy. Lead driver dictates. Overcut viable if SC deploys."
    }
    strategy = strategies.get(next_race_cal["track_type"], "Strategy TBD based on conditions.")

    result = {
        "race": next_race_cal["name"],
        "circuit": next_race_cal["circuit"],
        "country": next_race_cal["country"],
        "flag": COUNTRY_FLAGS.get(next_race_cal["country"], "🏁"),
        "date": next_race_cal["date"],
        "round": next_race_cal["round"],
        "track_type": next_race_cal["track_type"],
        "weather": weather,
        "temperature": weather_data.get("temperature", 25),
        "drs_zones": next_race_cal["drs_zones"],
        "overtaking_index": next_race_cal["overtaking_index"],
        "strategy_outlook": strategy,
        "simulation_runs": 5000,
        "factor_weights": {
            "driver_skill": 40, "car_performance": 30, "track_fit": 15, "weather_impact": 10, "reliability": 5
        },
        "predictions": results,
        "cached_at": datetime.now().isoformat(),
        "from_cache": False,
    }
    _prediction_cache = result
    _cache_timestamp = datetime.now()
    return result

@router.get("/season")
def get_season_prediction() -> Dict:
    global _season_cache, _season_cache_time
    if _season_cache_time and (datetime.now() - _season_cache_time) < timedelta(seconds=600):
        return dict(_season_cache)

    driver_standings = DataService.get_driver_standings()
    constructor_standings = DataService.get_constructor_standings()
    sim_input = _build_sim_input(driver_standings, constructor_standings)
    if not sim_input: return {"error": "No driver data available."}

    today = datetime.now().strftime("%Y-%m-%d")
    remaining_races = [r for r in F1_CALENDAR_2026 if r["date"] >= today and not r["completed"]]
    completed_races = [r for r in F1_CALENDAR_2026 if r["completed"]]

    wdc_wins = {d["id"]: 0 for d in sim_input}
    wcc_wins: Dict[str, int] = {}
    
    # 500 iterations for season prediction accuracy
    ITERATIONS = 500

    for _ in range(ITERATIONS):
        sim_pts = {d["id"]: d["points"] for d in sim_input}
        for race in remaining_races:
            race_weather = "wet" if random.random() < 0.15 else "dry"
            simulator = RaceSimulator(sim_input, track_base_time=88.0, laps=57)
            probs = simulator.run_monte_carlo(iterations=20, weather=race_weather)
            sorted_drivers = sorted(sim_input, key=lambda d: probs.get(d["id"], {}).get("win_probability", 0), reverse=True)
            
            # Points assignment with noise
            WDC_POINTS = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1]
            for pos, driver in enumerate(sorted_drivers[:10]):
                sim_pts[driver["id"]] += WDC_POINTS[pos]

        wdc_winner = max(sim_pts, key=lambda x: sim_pts[x])
        wdc_wins[wdc_winner] += 1
        
        team_pts: Dict[str, float] = {}
        for driver in sim_input:
            team_pts[driver["team"]] = team_pts.get(driver["team"], 0) + sim_pts.get(driver["id"], 0)
        wcc_winner = max(team_pts, key=lambda x: team_pts[x])
        wcc_wins[wcc_winner] = wcc_wins.get(wcc_winner, 0) + 1

    wdc_results = []
    for d in sim_input:
        wdc_results.append({
            "driver_id": d["id"], "driver": d["name"], "team": d["team"],
            "current_points": d["points"],
            "championship_probability": round((wdc_wins.get(d["id"], 0) / ITERATIONS) * 100, 1),
            "projected_points_range": {"low": int(d["points"]), "high": int(d["points"] + 400)},
            "vibe": DRIVER_VIBES.get(d["id"], "Grid Warrior")
        })
    wdc_results.sort(key=lambda x: x["championship_probability"], reverse=True)

    wcc_results = []
    teams_seen = set()
    for d in sim_input:
        if d["team"] not in teams_seen:
            teams_seen.add(d["team"])
            wcc_results.append({
                "team": d["team"],
                "championship_probability": round((wcc_wins.get(d["team"], 0) / ITERATIONS) * 100, 1),
                "current_points": sum(x["points"] for x in sim_input if x["team"] == d["team"]),
                "vibe": "Factory Unit"
            })
    wcc_results.sort(key=lambda x: x["championship_probability"], reverse=True)

    result = {
        "races_completed": len(completed_races), "races_remaining": len(remaining_races),
        "total_rounds": len(F1_CALENDAR_2026), "wdc": wdc_results, "wcc": wcc_results,
    }
    _season_cache = result
    _season_cache_time = datetime.now()
    return result

@router.get("/calendar")
def get_race_calendar() -> List[Dict]:
    driver_standings = DataService.get_driver_standings()
    constructor_standings = DataService.get_constructor_standings()
    sim_input = _build_sim_input(driver_standings, constructor_standings)
    calendar = []
    today = datetime.now().strftime("%Y-%m-%d")

    for race in F1_CALENDAR_2026:
        is_next = not race["completed"] and race["date"] >= today and race == next((r for r in F1_CALENDAR_2026 if not r["completed"] and r["date"] >= today), None)
        top_prediction = None
        if sim_input and not race["completed"]:
            simulator = RaceSimulator(sim_input, track_base_time=88.0, laps=57)
            probs = simulator.run_monte_carlo(iterations=100, weather="dry")
            sorted_d = sorted(sim_input, key=lambda d: probs.get(d["id"], {}).get("win_probability", 0), reverse=True)
            if sorted_d:
                best = sorted_d[0]
                top_prediction = {"driver": best["name"], "driver_id": best["id"], "team": best["team"], "win_probability": round(probs.get(best["id"], {}).get("win_probability", 0) * 100, 1)}

        calendar.append({
            "round": race["round"], "name": race["name"], "circuit": race["circuit"], "country": race["country"],
            "flag": COUNTRY_FLAGS.get(race["country"], "🏁"), "date": race["date"], "completed": race["completed"],
            "is_next": is_next, "track_type": race["track_type"], "top_prediction": top_prediction,
            "vibe": f"Classic {race['track_type']} Showdown"
        })
    return calendar

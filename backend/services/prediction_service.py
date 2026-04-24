from sqlalchemy.orm import Session
from backend.database.models import Driver, Team, Race
from backend.simulation.race_simulator import RaceSimulator
from backend.services.data_service import DataService
from typing import List, Dict

class PredictionService:
    @staticmethod
    def get_race_predictions(db: Session, race_id: int, weather: str = None) -> Dict:
        race = db.query(Race).filter(Race.id == race_id).first()
        if not race:
            return {"error": "Race not found"}

        # Get live data from service
        live_drivers = DataService.get_drivers()
        live_standings = DataService.get_constructor_standings()
        live_weather = DataService.get_weather()

        # If weather is not provided, use live weather
        if not weather:
            temp = live_weather.get("temperature", 25)
            # Simple mapping: weathercode 0-1 clear, 2-3 cloudy, 51+ rain
            code = live_weather.get("weathercode", 0)
            if code >= 51:
                weather = "rainy"
            elif code >= 2:
                weather = "cloudy"
            else:
                weather = "dry"

        # Gather driver and team data
        drivers = db.query(Driver).all()
        sim_input = []
        for d in drivers:
            # Normalize driver performance with live standings
            # Ergast uses driverId like 'alonso', 'hamilton'
            # We assume our DB IDs match or we search by name
            base_performance = d.team.performance_index if d.team else 50
            
            # Adjust performance based on live constructor standings (optional refinement)
            live_standing = next((s for s in live_standings if s.get("Constructor", {}).get("constructorId") == d.team_id), None)
            if live_standing:
                # Use points to slightly boost performance (capped)
                points_boost = min(float(live_standing.get("points", 0)) / 100, 5.0)
                base_performance += points_boost

            sim_input.append({
                "id": d.id,
                "name": d.name,
                "skill_rating": d.skill_rating,
                "car_performance": base_performance,
                "consistency": d.consistency_score,
                "wet_skill": d.wet_performance,
                "overtake_ability": d.overtaking_success_rate
            })

        simulator = RaceSimulator(sim_input, laps=50)
        probabilities = simulator.run_monte_carlo(iterations=1000, weather=weather)

        # Structure response
        results = []
        for d_id, probs in probabilities.items():
            driver_name = next((d['name'] for d in sim_input if d['id'] == d_id), "Unknown")
            # Generate reasoning
            reasoning = "Strong recent form and high points per race"
            if probs["win_probability"] > 0.2:
                reasoning = "Dominant car performance and exceptional driver skill."
            elif probs["podium_probability"] > 0.4:
                reasoning = "Consistent podium contender with strong overtaking ability."
            elif probs["top_10_probability"] > 0.6:
                reasoning = "Reliable points finisher with solid mid-field pace."

            results.append({
                "driver": driver_name,
                "driver_id": d_id,
                "reasoning": reasoning,
                **probs
            })

        # Sort by win probability
        results.sort(key=lambda x: x["win_probability"], reverse=True)

        return {
            "race": race.name,
            "track_type": race.track_type,
            "weather": weather,
            "live_temp": live_weather.get("temperature"),
            "predictions": results[:10], # Top 10 favorites
            "real_time": DataService.is_cache_valid()
        }

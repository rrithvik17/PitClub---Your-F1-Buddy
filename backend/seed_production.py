import os
import sys

# Ensure backend and root are in path
root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.append(root_dir)

from backend.database.models import Base, engine, SessionLocal, Team, Driver, Race

def seed_production_data():
    print("Initializing production database...")
    Base.metadata.create_all(bind=engine)
    session = SessionLocal()

    print("Cleaning existing data...")
    session.query(Driver).delete()
    session.query(Team).delete()
    session.query(Race).delete()
    session.commit()

    print("Adding 2026 Season Teams...")
    teams = [
        Team(id="redbull", name="Red Bull Racing", performance_index=94.5, engine_power=96.0, aero_efficiency=95.0, development_trend="stable"),
        Team(id="ferrari", name="Scuderia Ferrari", performance_index=93.0, engine_power=97.5, aero_efficiency=91.0, development_trend="up"),
        Team(id="mclaren", name="McLaren F1 Team", performance_index=92.5, engine_power=94.0, aero_efficiency=93.5, development_trend="up"),
        Team(id="mercedes", name="Mercedes-AMG Petronas", performance_index=90.0, engine_power=95.0, aero_efficiency=89.5, development_trend="stable"),
        Team(id="astonmartin", name="Aston Martin Aramco", performance_index=88.5, engine_power=94.0, aero_efficiency=88.0, development_trend="down")
    ]
    session.add_all(teams)
    session.commit()

    print("Adding 2026 Season Drivers...")
    drivers = [
        Driver(id="verstappen", name="Max Verstappen", team_id="redbull", skill_rating=98.5, consistency_score=0.96, overtaking_success_rate=0.88, wet_performance=0.95, experience=11, career_wins=61, career_podiums=105, current_form="excellent", strengths=["Race Pace", "Consistency"], weaknesses=["Temperament"], best_tracks=["Spa", "Zandvoort"]),
        Driver(id="leclerc", name="Charles Leclerc", team_id="ferrari", skill_rating=96.2, consistency_score=0.88, overtaking_success_rate=0.92, wet_performance=0.82, experience=8, career_wins=7, career_podiums=36, current_form="good", strengths=["Qualifying", "Street Circuits"], weaknesses=["Tire Management"], best_tracks=["Monaco", "Baku"]),
        Driver(id="hamilton", name="Lewis Hamilton", team_id="ferrari", skill_rating=96.5, consistency_score=0.94, overtaking_success_rate=0.90, wet_performance=0.96, experience=19, career_wins=103, career_podiums=197, current_form="excellent", strengths=["Race Management", "Wet Weather"], weaknesses=["Qualifying Pace"], best_tracks=["Silverstone", "Hungaroring"]),
        Driver(id="norris", name="Lando Norris", team_id="mclaren", skill_rating=95.8, consistency_score=0.92, overtaking_success_rate=0.86, wet_performance=0.88, experience=7, career_wins=1, career_podiums=15, current_form="good", strengths=["Consistency", "Technical Feedback"], weaknesses=["Starts"], best_tracks=["Suzuka", "Austin"]),
        Driver(id="russell", name="George Russell", team_id="mercedes", skill_rating=94.5, consistency_score=0.89, overtaking_success_rate=0.84, wet_performance=0.85, experience=7, career_wins=2, career_podiums=11, current_form="average", strengths=["Qualifying", "Determination"], weaknesses=["Race Collisions"], best_tracks=["Interlagos", "Spa"])
    ]
    session.add_all(drivers)

    print("Adding 2026 Season Upcoming Races...")
    races = [
        Race(id=1, name="Bahrain Grand Prix", location="Sakhir", track_type="Fast", status="upcoming"),
        Race(id=2, name="Saudi Arabian Grand Prix", location="Jeddah", track_type="Street", status="upcoming"),
        Race(id=3, name="Australian Grand Prix", location="Melbourne", track_type="Technical", status="upcoming")
    ]
    session.add_all(races)
    
    session.commit()
    session.close()
    print("SUCCESS: Production database seeded with 2026 data.")

if __name__ == "__main__":
    seed_production_data()

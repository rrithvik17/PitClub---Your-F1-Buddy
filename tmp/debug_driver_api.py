import sys
import os
sys.path.append(os.getcwd())

from sqlalchemy.orm import Session
from backend.database.models import SessionLocal, Driver
from backend.services.data_service import DataService
from backend.services.prediction_service import PredictionService

def debug_driver(driver_id):
    db = SessionLocal()
    try:
        print(f"Testing driver: {driver_id}")
        driver = db.query(Driver).filter(Driver.id == driver_id).first()
        print(f"DB Driver: {driver.name if driver else 'Not found'}")
        
        print("Fetching career data...")
        career_data = DataService.get_driver_career_data(driver_id)
        if not career_data:
            print("No career data found (live or fallback)")
        else:
            print("Career data fetched successfully")
            
        print("Fetching race predictions...")
        sim_data = PredictionService.get_race_predictions(db, 1)
        print("Predictions fetched successfully")
        
        probabilities = next(
            (p for p in sim_data.get("predictions", []) if p["driver_id"] == driver_id),
            {"win_probability": 0.05, "podium_probability": 0.15, "top10_probability": 0.45}
        )
        print(f"Probabilities: {probabilities}")
        
        print("Integration successful!")
        
    except Exception as e:
        print(f"CRITICAL ERROR: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    driver_id = "leclerc"
    if len(sys.argv) > 1:
        driver_id = sys.argv[1]
    debug_driver(driver_id)

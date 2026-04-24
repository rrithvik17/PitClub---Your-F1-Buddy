from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database.models import get_db, Driver
from backend.services.data_service import DataService
from backend.services.prediction_service import PredictionService

router = APIRouter(prefix="/drivers", tags=["drivers"])

@router.get("/")
def list_drivers(db: Session = Depends(get_db)):
    """Returns the full 20-driver grid using live data, merged with internal stats."""
    db_drivers = {d.id: d for d in db.query(Driver).all()}
    live_drivers = DataService.get_drivers()
    
    results = []
    for ld in live_drivers:
        driver_id = ld.get("driverId")
        name = f"{ld.get('givenName')} {ld.get('familyName')}"
        d = db_drivers.get(driver_id)
        
        # We need "points" or "wins" to show on the card now instead of form/skill rating
        # Let's extract points from driver standings
        standings = DataService.get_driver_standings()
        d_standing = next((s for s in standings if s.get("Driver", {}).get("driverId") == driver_id), None)
        points = float(d_standing.get("points", 0)) if d_standing else 0.0
        wins = int(d_standing.get("wins", 0)) if d_standing else 0
        
        results.append({
            "id": driver_id,
            "name": name,
            "team": d.team.name if d and d.team else "Provisional Team",
            "image_url": ld.get("image_url", DataService.get_driver_image(driver_id)),
            "points": points,
            "wins": wins
        })
        
    # Fallback if live data is empty, return database drivers
    if not results:
        for d in db_drivers.values():
            results.append({
                "id": d.id,
                "name": d.name,
                "team": d.team.name if d.team else "Independent",
                "points": 0,
                "wins": 0
            })
            
    return {"drivers": results}

@router.get("/{driver_id}")
def get_driver_detail(driver_id: str, db: Session = Depends(get_db)):
    """Returns ultra-detailed analytical profile, career statistics, and team history."""
    driver = db.query(Driver).filter(Driver.id == driver_id).first()
    
    # Team Branding Hex Codes (Matching Ergast IDs)
    TEAM_BRANDING = {
        "red_bull": "#3671C6",
        "ferrari": "#E10600",
        "mclaren": "#FF8700",
        "mercedes": "#27F4D2",
        "aston_martin": "#229971",
        "alpine": "#0093CC",
        "williams": "#64C4FF",
        "rb": "#1034D1",
        "haas": "#B6BABD",
        "kick_sauber": "#52E252",
        "sauber": "#52E252",
        "Independent": "#64748b"
    }

    # Refined Fallbacks (if completely offline)
    career_data = DataService.get_driver_career_data(driver_id)
    if not career_data:
        if not driver:
            raise HTTPException(status_code=404, detail="Driver not found")
        career_data = {
            "info": {"givenName": driver.name.split()[0], "familyName": driver.name.split()[-1], "nationality": driver.nationality},
            "stats": {"total_races": 0, "wins": 0, "podiums": 0, "total_points": 0.0, "poles": 0, "fastest_laps": 0, "avg_finish": 0.0},
            "advanced_metrics": {"win_rate": 0, "podium_rate": 0, "points_per_race": 0, "consistency_score": 0},
            "recent_form": {"last_5_positions": [], "avg_finish": 0.0, "points_scored": 0},
            "teams": [driver.team.name] if driver.team else ["Independent"],
            "image_url": "/drivers/silhouette.png"
        }

    team_standings = DataService.get_constructor_standings()
    team_id = driver.team_id if driver else "Independent"
    team_info = next((s for s in team_standings if s.get("Constructor", {}).get("constructorId") == team_id), None)
    
    first_name = career_data['info'].get('givenName', "Unknown")
    last_name = career_data['info'].get('familyName', "Driver")
    full_name = f"{first_name} {last_name}"

    # Strict Output Schema
    return {
        "driver": {
            "id": driver_id,
            "name": full_name,
            "nationality": career_data['info'].get('nationality', "Unknown"),
            "date_of_birth": career_data['info'].get("dateOfBirth")
        },
        "current_team": {
            "id": team_id,
            "name": driver.team.name if driver and driver.team else (career_data['teams'][-1] if career_data['teams'] else "Unknown"),
            "ranking": team_info.get("position") if team_info else "N/A",
            "points": team_info.get("points") if team_info else "0",
            "primary_color": TEAM_BRANDING.get(team_id, "#64748b")
        },
        "career_stats": career_data['stats'],
        "performance_metrics": career_data['advanced_metrics'],
        "recent_form": career_data['recent_form'],
        "team_history": career_data['teams'],
        "image_url": career_data.get("image_url", "/drivers/silhouette.png")
    }

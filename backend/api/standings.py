from fastapi import APIRouter, Depends
from typing import Dict, List
from backend.services.data_service import DataService

router = APIRouter(prefix="/standings", tags=["standings"])

@router.get("/")
def get_standings() -> Dict:
    """Returns official 2026 Championship standings for drivers and constructors."""
    drivers = DataService.get_driver_standings()
    constructors = DataService.get_constructor_standings()
    
    # Format Driver Standings
    formatted_drivers = []
    for s in drivers:
        d = s.get("Driver", {})
        c = s.get("Constructors", [{}])[0]
        formatted_drivers.append({
            "position": s.get("position"),
            "driver_name": f"{d.get('givenName')} {d.get('familyName')}",
            "team": c.get("name", "Unknown Team"),
            "points": s.get("points"),
            "wins": s.get("wins"),
            "driver_id": d.get("driverId"),
            "image_url": d.get("image_url", DataService.get_driver_image(d.get("driverId")))
        })
        
    # Format Constructor Standings
    formatted_constructors = []
    for s in constructors:
        c = s.get("Constructor", {})
        formatted_constructors.append({
            "position": s.get("position"),
            "team_name": c.get("name"),
            "points": s.get("points"),
            "wins": s.get("wins"),
            "constructor_id": c.get("constructorId")
        })
        
    return {
        "drivers": formatted_drivers,
        "constructors": formatted_constructors
    }

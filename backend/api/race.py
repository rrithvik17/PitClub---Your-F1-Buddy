from fastapi import APIRouter, Depends
from typing import Dict
from backend.services.data_service import DataService

router = APIRouter(prefix="/race", tags=["race"])

@router.get("/")
def get_race_schedule() -> Dict:
    """Returns both the next and last race info dynamically from live data."""
    next_r = DataService.get_race_info("next")
    last_r = DataService.get_race_info("last")
    
    return {
        "next": {
            "race_name": next_r.get("raceName", "Telemetry Syncing"),
            "circuit": next_r.get("Circuit", {}).get("circuitName", "Stand By"),
            "location": next_r.get("Circuit", {}).get("Location", {}).get("locality", "Unknown"),
            "date": next_r.get("date", "Awaiting Data"),
            "sessions": next_r.get("sessions", []),
            "status": "upcoming"
        } if next_r else None,
        "last": {
            "race_name": last_r.get("raceName"),
            "circuit": last_r.get("Circuit", {}).get("circuitName"),
            "location": last_r.get("Circuit", {}).get("Location", {}).get("locality"),
            "date": last_r.get("date"),
            "winner": last_r.get("Results", [{}])[0].get("Driver", {}).get("familyName", "TBD"),
            "status": "completed"
        } if last_r else None
    }

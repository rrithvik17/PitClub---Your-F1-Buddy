from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database.models import get_db, Team

from backend.services.data_service import DataService

router = APIRouter(prefix="/teams", tags=["teams"])

@router.get("/")
def list_teams(db: Session = Depends(get_db)):
    """Returns a summary list of all teams with live constructor standings."""
    db_teams = db.query(Team).all()
    live_standings = DataService.get_standings()
    
    results = []
    for t in db_teams:
        # Match with Ergast constructorId
        live_info = next((ls for ls in live_standings if ls.get("Constructor", {}).get("constructorId") == t.id), None)
        
        results.append({
            "id": t.id,
            "name": t.name,
            "points": live_info.get("points") if live_info else 0,
            "position": live_info.get("position") if live_info else "N/A",
            "performance_index": t.performance_index,
            "trend": t.development_trend,
            "is_live": live_info is not None
        })
        
    return {"teams": results}

@router.get("/{team_id}")
def get_team_detail(team_id: str, db: Session = Depends(get_db)):
    team = db.query(Team).filter(Team.id == team_id).first()
    if not team:
        raise HTTPException(status_code=404, detail="Team not found")
    
    live_standings = DataService.get_standings()
    live_info = next((ls for ls in live_standings if ls.get("Constructor", {}).get("constructorId") == team.id), None)

    return {
        "id": team.id,
        "name": team.name,
        "base": team.base,
        "power_unit": team.power_unit,
        "performance_index": team.performance_index,
        "development_trend": team.development_trend,
        "points": live_info.get("points") if live_info else 0,
        "position": live_info.get("position") if live_info else "N/A",
        "is_live": live_info is not None,
        "strengths": team.strengths,
        "drivers": [
            {"id": d.id, "name": d.name} for d in team.drivers
        ]
    }

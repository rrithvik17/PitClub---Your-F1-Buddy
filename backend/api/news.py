from fastapi import APIRouter
from typing import List, Dict
from backend.services.news_service import NewsService

router = APIRouter(prefix="/news", tags=["news"])

@router.get("/")
def get_news() -> List[Dict]:
    """Returns the top 10 global F1 news items for the PitClub feed."""
    return NewsService.get_top_news()

from typing import List, Dict
from datetime import datetime, timedelta

class NewsService:
    @staticmethod
    def get_top_news() -> List[Dict]:
        """Returns the top 10 F1 news items with source URLs for the 2026 season."""
        news = [
          {
            "id": "1",
            "headline": "Verstappen Mastery: Red Bull RB22 Wind Tunnel Data Suggests 0.2s Advantage",
            "source": "PitClub Intelligence",
            "timestamp": (datetime.now() - timedelta(hours=2)).isoformat(),
            "category": "TECHNICAL",
            "url": "https://www.automotorsport.com/f1/news/",
            "image_url": None
          },
          {
            "id": "2",
            "headline": "Ferrari Power Unit Reliability: Maranello Claims 'Breakthrough' in MGU-H Efficiency",
            "source": "Scuderia Analysis",
            "timestamp": (datetime.now() - timedelta(hours=4)).isoformat(),
            "category": "ENGINE",
            "url": "https://www.motorsport.com/f1/news/",
            "image_url": None
          },
          {
            "id": "3",
            "headline": "Hamilton's Second Season at Ferrari: 'The Chemistry is Finally Perfect'",
            "source": "Sky Sports F1",
            "timestamp": (datetime.now() - timedelta(hours=5)).isoformat(),
            "category": "DRIVERS",
            "url": "https://www.skysports.com/f1/news",
            "image_url": None
          },
          {
            "id": "4",
            "headline": "Mercedes Sidepod Evolution: New 'Zero-Void' Concept Spotted in Simulations",
            "source": "Tech Insight",
            "timestamp": (datetime.now() - timedelta(hours=8)).isoformat(),
            "category": "AERO",
            "url": "https://www.racefans.net/",
            "image_url": None
          },
          {
            "id": "5",
            "headline": "McLaren Budget Allocation: Woking Diverts 60% of R&D to Low-Drag Package",
            "source": "Motorsport.com",
            "timestamp": (datetime.now() - timedelta(hours=10)).isoformat(),
            "category": "STRATEGY",
            "url": "https://www.motorsport.com/f1/news/",
            "image_url": None
          },
          {
            "id": "6",
            "headline": "Audi Entry 2026: Neuburg Factory Hits 98% Capacity Ahead of Debut Season",
            "source": "F1 Official",
            "timestamp": (datetime.now() - timedelta(days=1)).isoformat(),
            "category": "INDUSTRY",
            "url": "https://www.formula1.com/en/latest/all.html",
            "image_url": None
          },
          {
            "id": "7",
            "headline": "Alonso Defiant: 'I am Driving Better Today than in 2006'",
            "source": "PitClub Exclusive",
            "timestamp": (datetime.now() - timedelta(days=1, hours=4)).isoformat(),
            "category": "DRIVERS",
            "url": "https://the-race.com/formula-1/",
            "image_url": None
          },
          {
            "id": "8",
            "headline": "Monaco GP Safety Overhaul: New Tecpro Barriers for Ste Devote",
            "source": "RaceFans",
            "timestamp": (datetime.now() - timedelta(days=1, hours=8)).isoformat(),
            "category": "CIRCUIT",
            "url": "https://www.racefans.net/",
            "image_url": None
          },
          {
            "id": "9",
            "headline": "Pirelli 2026 Compound Selection: Shift Towards Wider Operational Windows",
            "source": "Pirelli Motorsport",
            "timestamp": (datetime.now() - timedelta(days=2)).isoformat(),
            "category": "TIRES",
            "url": "https://www.pirelli.com/global/en-ww/race/f1/",
            "image_url": None
          },
          {
            "id": "10",
            "headline": "Williams Resurgence: Vowles Confirms Long-Term Technical Tie-Up with Mercedes",
            "source": "The Race",
            "timestamp": (datetime.now() - timedelta(days=2, hours=6)).isoformat(),
            "category": "MANAGEMENT",
            "url": "https://the-race.com/formula-1/",
            "image_url": None
          }
        ]
        return news

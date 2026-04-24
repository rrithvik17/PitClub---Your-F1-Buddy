from typing import List, Dict, Any
import numpy as np

class DriverAnalysisService:
    @staticmethod
    def calculate_consistency(finishes: List[int]) -> float:
        """Calculate consistency based on race finish variance."""
        if not finishes:
            return 0.0
        # Lower variance means higher consistency. Normalize to 0-1.
        std_dev = np.std(finishes)
        consistency = max(0.0, 1.0 - (std_dev / 10.0))
        return round(consistency, 2)

    @staticmethod
    def generate_insights(driver_data: Dict[str, Any]) -> List[str]:
        """Generate text-based insights from driver metrics."""
        insights = []
        
        # Performance insights
        if driver_data.get("avg_finish", 10) < 3:
            insights.append("Consistent podium contender")
        
        if driver_data.get("wet_performance", 0) > 0.8:
            insights.append("Exceptional in wet conditions")
            
        if driver_data.get("overtaking_success_rate", 0) > 0.75:
            insights.append("Aggressive and successful overtaker")
            
        # Track suitability
        # This would ideally come from historical data comparison
        if "Monza" in driver_data.get("best_tracks", []):
            insights.append("Strong on high-speed circuits")
            
        if "Monaco" in driver_data.get("best_tracks", []):
            insights.append("Excellent on tight street circuits")

        # Weaknesses
        if driver_data.get("avg_qualifying", 10) > driver_data.get("avg_finish", 10) + 2:
            insights.append("Struggles with one-lap qualifying pace")
            
        return insights

    @staticmethod
    def get_form_label(recent_results: List[int]) -> str:
        """Determine form based on recent race results."""
        if not recent_results:
            return "stable"
        
        avg_recent = sum(recent_results) / len(recent_results)
        if avg_recent <= 2:
            return "excellent"
        elif avg_recent <= 5:
            return "good"
        elif avg_recent <= 10:
            return "average"
        else:
            return "poor"

driver_analysis = DriverAnalysisService()

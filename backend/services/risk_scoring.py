"""
============================================================
NutriMap Centralized Risk Scoring & Classification Service
============================================================
Single-source canonical functions for:
1. Malnutrition Risk Score Calculation (0.0 - 100.0%)
2. Deterministic Risk Classification Bounds:
   - LOW: 0.0 - 20.0%
   - MODERATE: 20.1 - 35.0%
   - HIGH: 35.1 - 50.0%
   - SEVERE: > 50.0%
3. Risk Contributor Extraction & Explainability
"""

from typing import Dict, Any, List, Optional
import numpy as np

# Canonical Risk Colors
RISK_COLORS = {
    "LOW": "#16A34A",
    "MODERATE": "#D97706",
    "HIGH": "#EA580C",
    "SEVERE": "#DC2626",
    "INSUFFICIENT_DATA": "#94A3B8"
}

def classify_risk_score(score: Optional[float]) -> str:
    """Centralized single-source function for risk categorization."""
    if score is None or np.isnan(score):
        return "Insufficient Data"
    s = float(score)
    if s <= 20.0:
        return "LOW"
    elif s <= 35.0:
        return "MODERATE"
    elif s <= 50.0:
        return "HIGH"
    else:
        return "SEVERE"

def calculate_composite_risk_score(indicators: Dict[str, float]) -> float:
    """Calculates composite malnutrition risk score (0-100) from indicator percentages."""
    weights = {
        "stunting_pct": 0.22,
        "underweight_pct": 0.18,
        "wasting_pct": 0.15,
        "severe_wasting_pct": 0.15,
        "child_anemia_pct": 0.10,
        "maternal_bmi_low_pct": 0.05,
        "maternal_anemia_pct": 0.05,
        "inadequate_diet_pct": 0.04,
        "unimproved_sanitation_pct": 0.02,
        "unclean_fuel_pct": 0.02,
        "illiteracy_pct": 0.02
    }
    
    score = 0.0
    total_weight = 0.0
    for key, weight in weights.items():
        val = indicators.get(key, None)
        if val is not None and not np.isnan(val):
            score += float(val) * weight
            total_weight += weight
            
    if total_weight > 0:
        score = (score / total_weight)
    return round(float(np.clip(score, 0.0, 100.0)), 1)

def get_risk_contributors_breakdown(indicators: Dict[str, float]) -> List[str]:
    """Returns top 3 risk factors driving region's risk score."""
    candidates = [
        ("Child Anemia", indicators.get("child_anemia_pct", 0.0)),
        ("High Stunting", indicators.get("stunting_pct", 0.0)),
        ("High Underweight", indicators.get("underweight_pct", 0.0)),
        ("High Wasting", indicators.get("wasting_pct", 0.0)),
        ("Severe Wasting", indicators.get("severe_wasting_pct", 0.0)),
        ("Maternal Low BMI", indicators.get("maternal_bmi_low_pct", 0.0)),
        ("Inadequate Diet", indicators.get("inadequate_diet_pct", 0.0))
    ]
    sorted_items = sorted(candidates, key=lambda x: x[1], reverse=True)
    return [item[0] for item in sorted_items[:3]]

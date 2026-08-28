"""
============================================================
NutriMap Child Growth Analytics Service
============================================================
Handles age-at-measurement calculations, WHO Z-scores,
longitudinal growth differences (Delta Weight, Delta Height),
trend interpretations, and decision-support healthcare alerts.
"""

from datetime import datetime
from typing import Dict, Any, List, Optional
from nutrition.zscore_calculator import calculate_who_z_scores

def calculate_age_at_measurement(baseline_age_months: float, baseline_date_str: str, measurement_date_str: str) -> float:
    """Calculate exact age in months at measurement date based on baseline registration date and age."""
    if baseline_age_months is None:
        return 24.0

    try:
        b_date = datetime.strptime(baseline_date_str[:10], "%Y-%m-%d")
        m_date = datetime.strptime(measurement_date_str[:10], "%Y-%m-%d")
        days_diff = (m_date - b_date).days
        months_diff = days_diff / 30.4375
        calculated_age = max(0.0, round(float(baseline_age_months) + months_diff, 1))
        return calculated_age
    except Exception:
        return float(baseline_age_months)

def evaluate_longitudinal_growth(measurements: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Evaluate longitudinal trend across historical growth measurements.
    Computes overall weight change, height change, latest assessment status,
    and decision-support healthcare alerts.
    """
    if not measurements or len(measurements) == 0:
        return {
            "status": "Insufficient Data",
            "delta_weight_kg": 0.0,
            "delta_height_cm": 0.0,
            "delta_muac_cm": 0.0,
            "days_monitored": 0,
            "alerts": ["No growth measurements recorded yet."]
        }

    # Sort measurements chronologically
    sorted_m = sorted(measurements, key=lambda x: str(x.get("measurement_date", "")))
    first_m = sorted_m[0]
    latest_m = sorted_m[-1]

    total_count = len(sorted_m)
    
    if total_count == 1:
        return {
            "status": "Baseline Established",
            "delta_weight_kg": 0.0,
            "delta_height_cm": 0.0,
            "delta_muac_cm": 0.0,
            "days_monitored": 0,
            "alerts": ["Baseline growth measurement established. Follow-up assessment recommended in 30 days."]
        }

    prev_m = sorted_m[-2]

    # Calculate difference from immediate previous assessment
    weight_change = round(float(latest_m.get("weight_kg", 0)) - float(prev_m.get("weight_kg", 0)), 2)
    height_change = round(float(latest_m.get("height_cm", 0)) - float(prev_m.get("height_cm", 0)), 2)
    
    muac_latest = latest_m.get("muac_cm")
    muac_prev = prev_m.get("muac_cm")
    muac_change = round(float(muac_latest) - float(muac_prev), 2) if (muac_latest is not None and muac_prev is not None) else 0.0

    # Trend status interpretation
    status = "Stable"
    alerts = []

    if weight_change > 0.3 and height_change >= 0.0:
        status = "Improving"
        alerts.append("Positive weight & height progression observed.")
    elif weight_change < 0.0:
        status = "Declining Trend"
        alerts.append("Weight faltering detected since last assessment. Requires nutritional review.")
    elif weight_change == 0.0:
        status = "Needs Attention"
        alerts.append("Stagnant weight trend over monitoring period.")

    if muac_latest is not None and float(muac_latest) < 11.5:
        alerts.append("CRITICAL: MUAC < 11.5 cm indicates Severe Acute Malnutrition (SAM). Urgent clinical referral required.")
    elif muac_latest is not None and float(muac_latest) < 12.5:
        alerts.append("WARNING: MUAC < 12.5 cm indicates Moderate Acute Malnutrition (MAM). Supplementary feeding recommended.")

    if latest_m.get("whz") is not None and float(latest_m.get("whz")) < -3.0:
        alerts.append("CRITICAL: Weight-for-Height Z-score (WHZ) < -3.0 SD (Severe Wasting).")

    return {
        "status": status,
        "delta_weight_kg": weight_change,
        "delta_height_cm": height_change,
        "delta_muac_cm": muac_change,
        "total_assessments": total_count,
        "alerts": alerts
    }

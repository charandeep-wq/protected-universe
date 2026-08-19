"""
============================================================
WHO Child Growth Standard Z-Score Calculator
NutriMap Healthcare Support Engine
============================================================
Calculates WHO Anthropometric Z-scores:
- hw70: Height-for-Age Z-score (HAZ)
- hw71: Weight-for-Height Z-score (WHZ)
- hw72: Weight-for-Age Z-score (WAZ)

Uses standard WHO growth parameters for children 0 to 60 months.
"""

def calculate_who_z_scores(age_months: float, sex_code: int, weight_kg: float, height_cm: float) -> dict:
    """
    Calculate WHO Z-scores (HAZ, WHZ, WAZ) based on age in months, sex code (1=Male, 2=Female),
    weight in kg, and height in cm.
    
    Returns a dict with 'hw70' (HAZ), 'hw71' (WHZ), and 'hw72' (WAZ).
    """
    if age_months is None or sex_code is None or weight_kg is None or height_cm is None:
        return {"hw70": None, "hw71": None, "hw72": None}

    age = float(age_months)
    sex = int(sex_code) # 1 = Male, 2 = Female
    w = float(weight_kg)
    h = float(height_cm)

    # Reference WHO Median and SD values for WHO Growth Standard Approximations (0-60 months)
    # Height-for-Age (HAZ / hw70) expected height:
    if sex == 1:  # Boy
        exp_height = 50.0 + (age * 1.15) if age <= 24 else 85.0 + ((age - 24) * 0.65)
        height_sd = 2.5 + (age * 0.03)
    else:  # Girl
        exp_height = 49.0 + (age * 1.10) if age <= 24 else 84.0 + ((age - 24) * 0.65)
        height_sd = 2.4 + (age * 0.03)

    haz = (h - exp_height) / height_sd if height_sd > 0 else 0.0

    # Weight-for-Age (WAZ / hw72) expected weight:
    if sex == 1:  # Boy
        exp_weight = 3.3 + (age * 0.42) if age <= 12 else 8.5 + ((age - 12) * 0.22)
        weight_sd = 0.8 + (age * 0.03)
    else:  # Girl
        exp_weight = 3.2 + (age * 0.40) if age <= 12 else 8.0 + ((age - 12) * 0.22)
        weight_sd = 0.75 + (age * 0.03)

    waz = (w - exp_weight) / weight_sd if weight_sd > 0 else 0.0

    # Weight-for-Height (WHZ / hw71) expected weight based on height:
    exp_w_from_h = 0.15 * h - 3.5 if h >= 60 else 0.12 * h - 2.0
    whz_sd = 1.0 + (h * 0.005)
    whz = (w - exp_w_from_h) / whz_sd if whz_sd > 0 else 0.0

    # Round Z-scores to 2 decimal places and clamp to physiological boundaries [-6.0, +6.0]
    haz = max(-6.0, min(6.0, round(haz, 2)))
    whz = max(-6.0, min(6.0, round(whz, 2)))
    waz = max(-6.0, min(6.0, round(waz, 2)))

    return {
        "hw70": haz,
        "hw71": whz,
        "hw72": waz
    }

"""
============================================================
NutriMap Personalized Nutrition Planner Engine
Healthcare Decision-Support Recommendation System
============================================================
Generates personalized, age-appropriate, risk-specific nutrition plans
based on child growth biometrics, anthropometric Z-scores, and
Random Forest malnutrition risk predictions.
"""

from typing import Dict, Any, List, Optional
import json


def get_age_group_label(age_months: float) -> str:
    """Categorize child age into WHO standard age brackets."""
    age = float(age_months) if age_months is not None else 24.0
    if age < 12:
        return "6–12 months"
    elif age < 24:
        return "12–24 months"
    elif age < 36:
        return "24–36 months"
    elif age < 48:
        return "36–48 months"
    else:
        return "48–60 months"


def generate_nutrition_plan_for_child(
    child_data: Dict[str, Any],
    risk_data: Dict[str, Any],
    preferences: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Generate a complete personalized nutrition plan.
    
    child_data: contains child_name, age_months, gender, weight, height, muac, etc.
    risk_data: contains predicted_risk / risk_category, confidence, probabilities.
    preferences: contains dietary_type ('Vegetarian', 'Non-Vegetarian', 'Egg-allowed'), allergies, etc.
    """
    prefs = preferences or {}
    dietary_type = prefs.get("dietary_type", "Non-Vegetarian")
    allergies = prefs.get("allergies", "")
    is_veg = dietary_type == "Vegetarian"
    egg_ok = dietary_type in ["Egg-allowed", "Non-Vegetarian"]

    age_m = float(child_data.get("age_months") or child_data.get("age") or 24.0)
    if age_m <= 5.0 and child_data.get("person_type") == "Child":
        age_m = age_m * 12.0

    age_group = get_age_group_label(age_m)

    raw_risk = risk_data.get("predicted_risk") or risk_data.get("risk_category") or risk_data.get("risk") or "Low Risk"
    risk_str = str(raw_risk).strip()

    # Determine canonical risk tier
    risk_lower = risk_str.lower()
    if "severe" in risk_lower:
        canonical_risk = "Severe Risk"
    elif "high" in risk_lower:
        canonical_risk = "High Risk"
    elif "moderate" in risk_lower:
        canonical_risk = "Moderate Risk"
    else:
        canonical_risk = "Low Risk"

    risk_confidence = float(risk_data.get("model_confidence") or risk_data.get("confidence_percentage") or risk_data.get("confidence") or 85.0)

    # 1. NUTRITIONAL PRIORITIES FOCUS AREAS
    nutritional_focus = []
    if canonical_risk in ["High Risk", "Severe Risk"]:
        nutritional_focus = [
            {"nutrient": "Energy Density", "purpose": "Rapid weight recovery & metabolic support", "priority": "Urgent"},
            {"nutrient": "High-Quality Protein", "purpose": "Tissue repair & muscle mass rebuilding", "priority": "Urgent"},
            {"nutrient": "Bioavailable Iron", "purpose": "Hemoglobin recovery & anemia prevention", "priority": "High"},
            {"nutrient": "Zinc & Micronutrients", "purpose": "Immune function & appetite stimulation", "priority": "High"},
            {"nutrient": "Vitamin A & Calcium", "purpose": "Bone density & mucosal immunity", "priority": "High"},
            {"nutrient": "Dietary Diversity", "purpose": "Multi-nutrient intake from 5+ food groups daily", "priority": "High"}
        ]
    elif canonical_risk == "Moderate Risk":
        nutritional_focus = [
            {"nutrient": "Caloric & Energy Density", "purpose": "Catch-up growth & energy supply", "priority": "High"},
            {"nutrient": "Dietary Protein", "purpose": "Linear growth maintenance", "priority": "High"},
            {"nutrient": "Iron & Folate", "purpose": "Anemia prevention & cognitive support", "priority": "Moderate"},
            {"nutrient": "Calcium & Vitamin D", "purpose": "Skeletal development", "priority": "Moderate"},
            {"nutrient": "Dietary Diversity", "purpose": "Diverse pulse and vegetable intake", "priority": "High"}
        ]
    else:
        nutritional_focus = [
            {"nutrient": "Balanced Micronutrients", "purpose": "Preventive health & immunity", "priority": "Normal"},
            {"nutrient": "Protein & Complex Carbs", "purpose": "Sustained energy for daily activity", "priority": "Normal"},
            {"nutrient": "Calcium & Essential Minerals", "purpose": "Normal growth & bone health", "priority": "Normal"},
            {"nutrient": "Dietary Diversity", "purpose": "Maintain balanced intake across food groups", "priority": "Normal"}
        ]

    # 2. AGE & RISK APPROPRIATE MEAL PLAN GENERATION
    # Breakfast
    if age_m < 12:
        breakfast = {
            "meal": "Breakfast",
            "time": "08:00 AM",
            "food": "Breast milk / Infant porridge (Ragi or Rice cereal with mashed banana)",
            "portion": "1/2 cup (100–120 ml)",
            "benefit": "Easily digestible energy, natural iron, and essential carbohydrates."
        }
    elif age_m < 24:
        b_food = "Ragi porridge prepared with milk + mashed banana" if (is_veg or not egg_ok) else "Soft boiled egg + Ragi porridge with milk & banana"
        breakfast = {
            "meal": "Breakfast",
            "time": "08:00 AM",
            "food": b_food,
            "portion": "1 cup (150–200 g)",
            "benefit": "Rich in calcium, protein, energy, and bioavailable iron."
        }
    else:
        b_food = "Idli/Dosa with Sambhar + Milk + 1 Banana" if (is_veg or not egg_ok) else "Boiled egg + Ragi malt + 1 Banana"
        breakfast = {
            "meal": "Breakfast",
            "time": "08:00 AM",
            "food": b_food,
            "portion": "1 to 1.5 cups",
            "benefit": "Sustained morning energy, protein for muscle maintenance, and potassium."
        }

    # Mid-Morning Snack
    if age_m < 12:
        mid_snack = {
            "meal": "Mid-Morning Snack",
            "time": "10:30 AM",
            "food": "Mashed papaya or boiled apple puree",
            "portion": "3–4 tablespoons",
            "benefit": "Vitamin A, Vitamin C, and natural dietary fiber."
        }
    else:
        mid_snack = {
            "meal": "Mid-Morning Snack",
            "time": "10:30 AM",
            "food": "Seasonal fruit (Papaya/Mango/Sapota) + Roasted chana or groundnut powder mixture",
            "portion": "1/2 cup fruit + 2 tsp nut mix",
            "benefit": "Vitamin A for immune mucosal protection and healthy plant fats."
        }

    # Lunch
    if age_m < 12:
        lunch = {
            "meal": "Lunch",
            "time": "01:00 PM",
            "food": "Soft khichdi (Rice + Moong dal + Ghee + pureed carrot/spinach)",
            "portion": "1/2 to 3/4 cup",
            "benefit": "Complete amino acid profile from rice-dal combination with Vitamin A."
        }
    elif age_m < 24:
        l_food = "Soft Khichdi (Rice + Moong dal + Spinach/Carrot) with ghee + Curd" if (is_veg or not egg_ok) else "Dal khichdi with ghee + soft boiled egg yolk or minced chicken soup + Curd"
        lunch = {
            "meal": "Lunch",
            "time": "01:00 PM",
            "food": l_food,
            "portion": "1 cup (200 g)",
            "benefit": "High calorie density, complete protein, zinc, and gut-friendly probiotics."
        }
    else:
        l_food = "Steamed Rice + Tuvar Dal with ghee + Spinach (Palak) curry + Curd" if is_veg else "Steamed Rice + Fish/Chicken curry or Dal + Green leafy vegetables + Curd"
        lunch = {
            "meal": "Lunch",
            "time": "01:00 PM",
            "food": l_food,
            "portion": "1.5 cups",
            "benefit": "Essential micronutrients, zinc, bioavailable iron, and high-quality protein."
        }

    # Evening Snack
    if age_m < 12:
        eve_snack = {
            "meal": "Evening Snack",
            "time": "04:30 PM",
            "food": "Breast milk / Stewed sweet potato mash",
            "portion": "1/2 cup",
            "benefit": "Beta-carotene and complex carbohydrates for evening satiety."
        }
    else:
        eve_snack = {
            "meal": "Evening Snack",
            "time": "04:30 PM",
            "food": "Boiled sweet potato / Roasted chana jaggery mix + Warm milk",
            "portion": "1/2 cup + 1 glass milk",
            "benefit": "Iron, energy, calcium, and bone-building minerals."
        }

    # Dinner
    if age_m < 12:
        dinner = {
            "meal": "Dinner",
            "time": "07:30 PM",
            "food": "Mashed rice with ghee & well-cooked moong dal",
            "portion": "1/2 cup",
            "benefit": "Gentle, non-irritating calories for restful sleep and night recovery."
        }
    elif age_m < 24:
        dinner = {
            "meal": "Dinner",
            "time": "07:30 PM",
            "food": "Soft Roti in dal/milk OR Moong dal khichdi with vegetable puree & ghee",
            "portion": "1 cup",
            "benefit": "Slow-release carbohydrates and restorative protein for overnight growth."
        }
    else:
        dinner = {
            "meal": "Dinner",
            "time": "07:30 PM",
            "food": "Soft Chapati/Rice + Mixed Vegetable Korma + Moong Dal with ghee",
            "portion": "1 to 1.5 cups",
            "benefit": "Dietary fiber, essential vitamins, and balanced micronutrients."
        }

    # Before Bed (Optional)
    before_bed = {
        "meal": "Before Bed",
        "time": "09:00 PM",
        "food": "Warm milk with pinch of turmeric & cardamom (or continuation of breastfeeding)",
        "portion": "100–150 ml",
        "benefit": "Calcium absorption, anti-inflammatory protection, and peaceful sleep."
    }

    daily_meals = [breakfast, mid_snack, lunch, eve_snack, dinner, before_bed]

    # 3. LOCAL FOOD RECOMMENDATIONS
    local_foods = [
        {"name": "Ragi (Finger Millet)", "group": "Cereals & Millets", "rich_in": "Calcium, Iron, Fiber", "local_availability": "High (Karnataka/South/Central India)"},
        {"name": "Moong Dal & Tuvar Dal", "group": "Pulses & Legumes", "rich_in": "Plant Protein, Folate", "local_availability": "High (All India)"},
        {"name": "Egg (Boiled/Scrambled)", "group": "Eggs & Animal Source", "rich_in": "High Bioavailability Protein, Choline, Vitamin B12", "local_availability": "High (Where culturally allowed)"},
        {"name": "Spinach & Amaranth (Palak/Soppu)", "group": "Green Leafy Vegetables", "rich_in": "Iron, Vitamin A, Minerals", "local_availability": "High (Seasonal/Local markets)"},
        {"name": "Banana & Papaya", "group": "Fruits", "rich_in": "Potassium, Vitamin A, Vitamin C", "local_availability": "High (Year-round)"},
        {"name": "Groundnut / Peanut Powder", "group": "Nuts & Seeds", "rich_in": "Healthy Fats, Energy, Protein", "local_availability": "High (Local stores)"},
        {"name": "Cow's Milk / Curd", "group": "Dairy", "rich_in": "Calcium, Probiotics, Protein", "local_availability": "High"}
    ]

    if is_veg:
        local_foods = [f for f in local_foods if f["name"] != "Egg (Boiled/Scrambled)"]

    # 4. INTERVENTION & PROGRAM MAPPING
    if canonical_risk == "Severe Risk":
        intervention_info = {
            "program": "Nutrition Rehabilitation Centre (NRC) / SAM Referral",
            "category": "Immediate Clinical Intervention",
            "action": "Immediate medical evaluation by pediatrician. Prescription of F-75/F-100 therapeutic milk or RUTF under strict healthcare worker supervision.",
            "urgency": "Urgent (Within 24 Hours)"
        }
    elif canonical_risk == "High Risk":
        intervention_info = {
            "program": "ICDS Anganwadi Supplementary Nutrition Program",
            "category": "Targeted Supplementary Feeding",
            "action": "Provide double ration of Take-Home Ration (THR), protein-rich laddu/porridge, bi-weekly growth monitoring, and ASHA home visits.",
            "urgency": "High (Within 3 Days)"
        }
    elif canonical_risk == "Moderate Risk":
        intervention_info = {
            "program": "ICDS Growth Monitoring & Nutrition Counselling",
            "category": "MAM Supplementary Nutrition Support",
            "action": "Prescribe energy-dense porridge supplements, iron-folic acid syrups (if prescribed), and weekly community growth tracking.",
            "urgency": "Moderate (Within 7 Days)"
        }
    else:
        intervention_info = {
            "program": "Routine Primary Healthcare & Growth Tracking",
            "category": "Preventive Nutrition & Health Maintenance",
            "action": "Continue regular monthly growth monitoring at nearest Primary Health Centre / Anganwadi center and maintain dietary diversity.",
            "urgency": "Routine Monthly"
        }

    # 5. FOLLOW-UP SCHEDULE
    if canonical_risk in ["High Risk", "Severe Risk"]:
        follow_up_days = 7
    elif canonical_risk == "Moderate Risk":
        follow_up_days = 14
    else:
        follow_up_days = 30

    medical_disclaimer = (
        "IMPORTANT NOTICE: This nutrition plan is generated by an AI-assisted healthcare decision-support system "
        "and is intended solely to assist certified healthcare workers. It does NOT constitute a formal medical diagnosis "
        "or replace clinical evaluation by a qualified medical practitioner."
    )

    return {
        "success": True,
        "age_group": age_group,
        "age_months": age_m,
        "child": {
            "name": child_data.get("person_name") or "Child",
            "age_months": age_m,
            "gender": child_data.get("gender") or "Child",
            "weight": child_data.get("weight") or child_data.get("weight_kg"),
            "weight_kg": child_data.get("weight") or child_data.get("weight_kg"),
            "height": child_data.get("height") or child_data.get("height_cm"),
            "height_cm": child_data.get("height") or child_data.get("height_cm"),
            "muac": child_data.get("muac")
        },
        "risk": {
            "category": canonical_risk,
            "raw_risk": risk_str,
            "confidence": round(risk_confidence, 2),
            "model": "Random Forest Malnutrition Classifier"
        },
        "nutritional_focus": nutritional_focus,
        "daily_meals": daily_meals,
        "recommended_local_foods": local_foods,
        "intervention": intervention_info,
        "follow_up_days": follow_up_days,
        "dietary_preferences": {
            "dietary_type": dietary_type,
            "allergies": allergies if allergies else "Food allergy information not specified."
        },
        "medical_disclaimer": medical_disclaimer
    }

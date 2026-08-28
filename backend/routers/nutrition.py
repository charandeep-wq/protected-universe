from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Dict, Any, Optional, List
import json

from database.connection import get_db
from database.crud import (
    create_nutrition_plan,
    get_nutrition_plans,
    get_nutrition_plan_by_case_id,
    get_prediction_by_case_id,
    get_latest_growth_measurement,
    delete_nutrition_plan as delete_plan_db
)
from database.models import User, ChildPrediction, NutritionPlanRecord
from nutrition.planner_engine import generate_nutrition_plan_for_child
from services.notification_service import process_nutrition_plan_event
from dependencies import require_any_authenticated, get_current_user

router = APIRouter(prefix="/nutrition-plans", tags=["Nutrition Planner"])

def verify_case_access(child: ChildPrediction, current_user: User):
    """Verify that the authenticated user is authorized to access this case."""
    user_role = current_user.role
    user_district = getattr(current_user, "district", None)

    if user_role in ("parent", "guide"):
        if child.created_by_user_id != current_user.id:
            raise HTTPException(
                status_code=403,
                detail="Access denied. You can only view your own child's records.",
            )
    elif user_role != "head_admin" and user_district:
        if not child.district or child.district.strip().lower() != user_district.strip().lower():
            raise HTTPException(
                status_code=403,
                detail="Access denied. This case record is outside your geographic scope.",
            )

router = APIRouter(prefix="/nutrition-plans", tags=["Nutrition Planner"])


class GeneratePlanRequest(BaseModel):
    case_id: str = Field(..., min_length=1)
    preferences: Optional[Dict[str, Any]] = None


class SavePlanRequest(BaseModel):
    case_id: str = Field(..., min_length=1)
    child_name: Optional[str] = "Registered Child"
    age_months: Optional[float] = 24.0
    gender: Optional[str] = "Child"
    risk_category: Optional[str] = "Moderate Risk"
    risk_probability: Optional[float] = 75.0
    weight: Optional[float] = None
    height: Optional[float] = None
    muac: Optional[float] = None
    dietary_preference: Optional[str] = "Standard"
    nutritional_focus: Optional[str] = "Calorie & Protein Support"
    daily_meals: Optional[Any] = None
    meal_plan: Optional[Any] = None
    recommendations: Optional[Any] = None
    supplements: Optional[Any] = None
    intervention: Optional[str] = None
    follow_up_date: Optional[str] = None


def format_plan_record(r) -> dict:
    """Safely format a NutritionPlanRecord instance into JSON dict."""
    daily_meals = getattr(r, "daily_meals", None)
    if isinstance(daily_meals, str):
        try:
            daily_meals = json.loads(daily_meals)
        except Exception:
            pass

    recommendations = getattr(r, "recommendations", None)
    if isinstance(recommendations, str):
        try:
            recommendations = json.loads(recommendations)
        except Exception:
            pass

    return {
        "id": r.id,
        "case_id": r.case_id,
        "child_name": getattr(r, "child_name", "Child"),
        "age_months": getattr(r, "age_months", None),
        "gender": getattr(r, "gender", None),
        "weight": getattr(r, "weight", None),
        "height": getattr(r, "height", None),
        "muac": getattr(r, "muac", None),
        "risk_category": getattr(r, "risk_category", "Moderate Risk"),
        "risk_probability": getattr(r, "risk_probability", 75.0),
        "dietary_preference": getattr(r, "dietary_preference", None),
        "nutritional_focus": getattr(r, "nutritional_focus", None),
        "daily_meals": daily_meals,
        "meal_plan": daily_meals,
        "recommendations": recommendations,
        "intervention": getattr(r, "intervention", None),
        "created_at": r.created_at.isoformat() if getattr(r, "created_at", None) else None
    }


@router.post("/generate")
def generate_plan(
    payload: GeneratePlanRequest, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Generate personalized daily nutrition plan for a child based on case ID."""
    try:
        child = get_prediction_by_case_id(db, payload.case_id)
        if not child:
            raise HTTPException(status_code=404, detail=f"Child case ID {payload.case_id} not found.")
        verify_case_access(child, current_user)

        latest_m = get_latest_growth_measurement(db, payload.case_id)
        weight_val = latest_m.weight_kg if (latest_m and latest_m.weight_kg) else getattr(child, "weight_kg", None)
        height_val = latest_m.height_cm if (latest_m and latest_m.height_cm) else getattr(child, "height_cm", None)
        muac_val = latest_m.muac_cm if (latest_m and latest_m.muac_cm) else None

        child_data = {
            "case_id": child.case_id,
            "person_name": child.person_name or "Child",
            "age_months": child.age_months or 24.0,
            "gender": child.gender or "Child",
            "weight": weight_val,
            "weight_kg": weight_val,
            "height": height_val,
            "height_cm": height_val,
            "muac": muac_val,
            "state": child.state,
            "district": child.district,
            "ward": child.ward
        }

        risk_data = {
            "predicted_risk": child.risk_category or "Low Risk",
            "risk_category": child.risk_category or "Low Risk",
            "confidence": child.confidence or 85.0,
            "intervention": child.intervention
        }

        plan = generate_nutrition_plan_for_child(child_data, risk_data, payload.preferences)
        return {
            "success": True,
            "message": f"Nutrition plan generated successfully for case ID {payload.case_id}.",
            "plan": plan
        }
    except HTTPException:
        raise
    except Exception as err:
        raise HTTPException(status_code=500, detail=f"Failed to generate nutrition plan: {str(err)}")


@router.post("")
def save_plan(
    payload: SavePlanRequest, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Save a generated nutrition plan record to database."""
    try:
        child = get_prediction_by_case_id(db, payload.case_id)
        if child:
            verify_case_access(child, current_user)
        data = {
            "case_id": payload.case_id,
            "child_name": payload.child_name,
            "age_months": payload.age_months,
            "gender": payload.gender,
            "risk_category": payload.risk_category or "Moderate Risk",
            "risk_probability": payload.risk_probability or 75.0,
            "weight": payload.weight,
            "height": payload.height,
            "muac": payload.muac,
            "dietary_preference": payload.dietary_preference,
            "nutritional_focus": payload.nutritional_focus,
            "daily_meals": json.dumps(payload.daily_meals or payload.meal_plan) if (payload.daily_meals or payload.meal_plan) else None,
            "recommendations": json.dumps(payload.recommendations or payload.supplements) if (payload.recommendations or payload.supplements) else None,
            "intervention": payload.intervention,
            "follow_up_date": payload.follow_up_date
        }
        saved_record = create_nutrition_plan(db, data)
        process_nutrition_plan_event(db, saved_record)
        return {
            "success": True,
            "message": "Nutrition plan saved successfully.",
            "plan_id": saved_record.id,
            "case_id": saved_record.case_id
        }
    except Exception as err:
        raise HTTPException(status_code=500, detail=f"Failed to save nutrition plan: {str(err)}")


@router.get("")
def list_plans(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Fetch all saved nutrition plans."""
    try:
        query = db.query(NutritionPlanRecord).join(
            ChildPrediction, NutritionPlanRecord.case_id == ChildPrediction.case_id
        )
        
        user_role = current_user.role
        user_district = getattr(current_user, "district", None)

        if user_role in ("parent", "guide"):
            query = query.filter(ChildPrediction.created_by_user_id == current_user.id)
        elif user_role != "head_admin" and user_district:
            query = query.filter(ChildPrediction.district.ilike(user_district))
            
        records = query.order_by(NutritionPlanRecord.created_at.desc()).all()
        
        plans_data = [format_plan_record(r) for r in records]
        return {
            "success": True,
            "count": len(plans_data),
            "total_plans": len(plans_data),
            "plans": plans_data
        }
    except Exception as err:
        raise HTTPException(status_code=500, detail=f"Failed to fetch nutrition plans: {str(err)}")


@router.get("/{case_id}")
def get_plan_by_case(
    case_id: str, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Fetch nutrition plan by child case ID."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail=f"Child case {case_id} not found.")
    verify_case_access(child, current_user)
    
    plan = get_nutrition_plan_by_case_id(db, case_id)
    if not plan:
        raise HTTPException(status_code=404, detail=f"Nutrition plan for case ID {case_id} not found.")
    return {
        "success": True,
        "plan": format_plan_record(plan)
    }


@router.delete("/{plan_id}")
def delete_plan(
    plan_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Delete a saved nutrition plan by plan ID."""
    # First fetch the plan to verify access
    plan = db.query(NutritionPlanRecord).filter(NutritionPlanRecord.id == plan_id).first()
    if not plan:
        raise HTTPException(status_code=404, detail=f"Plan with ID {plan_id} not found.")
    
    child = get_prediction_by_case_id(db, plan.case_id)
    if child:
        verify_case_access(child, current_user)
        
    success = delete_plan_db(db, plan_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Plan with ID {plan_id} not found.")
    return {"success": True, "message": f"Nutrition plan {plan_id} deleted."}

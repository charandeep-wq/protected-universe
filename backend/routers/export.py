from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Dict, Any

from database.connection import get_db
from database.models import User, ChildPrediction, WardSurvey, GrowthMeasurementRecord, NutritionPlanRecord
from dependencies import require_district_admin_or_above

router = APIRouter(prefix="/export", tags=["Data Export"])

@router.get("/district-data")
def export_district_data(
    current_user: User = require_district_admin_or_above(),
    db: Session = Depends(get_db),
) -> Dict[str, Any]:
    """
    Export all relevant datasets securely.
    - Head Admin gets all data.
    - District Admin gets ONLY data from their assigned geographic district.
    """
    is_global = current_user.role == "head_admin"
    if not is_global and (not current_user.state or not current_user.district):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have a defined geographic scope for data export."
        )

    # 1. Predictions
    pred_q = db.query(ChildPrediction)
    if not is_global:
        pred_q = pred_q.filter(
            ChildPrediction.state.ilike(current_user.state),
            ChildPrediction.district.ilike(current_user.district)
        )
    predictions = pred_q.all()
    valid_cases = [p.case_id for p in predictions if p.case_id]

    # 2. Ward Surveys
    survey_q = db.query(WardSurvey)
    if not is_global:
        survey_q = survey_q.filter(
            WardSurvey.state.ilike(current_user.state),
            WardSurvey.district.ilike(current_user.district)
        )
    surveys = survey_q.all()

    # 3. Growth Data
    growth_q = db.query(GrowthMeasurementRecord)
    if not is_global and valid_cases:
        growth_q = growth_q.filter(GrowthMeasurementRecord.case_id.in_(valid_cases))
    elif not is_global:
        growth_q = growth_q.filter(False) # No cases, no growth data
    growth_data = growth_q.all()

    # 4. Nutrition Data
    nut_q = db.query(NutritionPlanRecord)
    if not is_global and valid_cases:
        nut_q = nut_q.filter(NutritionPlanRecord.case_id.in_(valid_cases))
    elif not is_global:
        nut_q = nut_q.filter(False)
    nutrition_data = nut_q.all()

    return {
        "success": True,
        "data": {
            "predictions": [
                {
                    "case_id": r.case_id,
                    "person_name": r.person_name,
                    "age_months": r.age_months or r.age,
                    "gender": r.gender,
                    "risk_category": r.risk_category,
                    "intervention": r.intervention,
                    "state": r.state,
                    "district": r.district,
                    "ward": r.ward,
                    "created_at": r.created_at.isoformat() if getattr(r, "created_at", None) else None
                } for r in predictions
            ],
            "surveys": [
                {
                    "survey_id": s.survey_id,
                    "district": s.district,
                    "ward": s.ward,
                    "children_screened": s.children_screened,
                    "high_risk_cases": s.high_risk_cases,
                    "created_at": s.created_at.isoformat() if getattr(s, "created_at", None) else None
                } for s in surveys
            ],
            "growth": [
                {
                    "id": g.id,
                    "case_id": g.case_id,
                    "measurement_date": g.measurement_date,
                    "weight_kg": g.weight_kg,
                    "height_cm": g.height_cm,
                    "growth_status": g.growth_status
                } for g in growth_data
            ],
            "nutrition": [
                {
                    "id": n.id,
                    "case_id": n.case_id,
                    "risk_category": n.risk_category,
                    "intervention": n.intervention,
                    "created_at": n.created_at.isoformat() if getattr(n, "created_at", None) else None
                } for n in nutrition_data
            ]
        }
    }

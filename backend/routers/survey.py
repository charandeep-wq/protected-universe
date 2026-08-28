import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any

from database.connection import get_db
from database.crud import create_ward_survey, get_ward_surveys, get_ward_survey_by_id
from database.models import User
from dependencies import require_any_authenticated, require_asha_or_above

router = APIRouter(prefix="/ward-survey", tags=["Ward Surveys"])


class WardSurveySchema(BaseModel):
    patient_reference: Optional[str] = None
    household_info: Optional[Dict[str, Any]] = None
    beneficiary_counts: Optional[Dict[str, Any]] = None
    children_screened: int = Field(default=0)
    high_risk_cases: int = Field(default=0)
    observations: Optional[str] = None


@router.post("")
def submit_ward_survey(
    payload: WardSurveySchema,
    db: Session = Depends(get_db),
    current_user: User = require_asha_or_above(),
):
    """
    Submit a new Ward Survey.
    Only ASHA workers or above can submit surveys.
    The geographic scope is automatically bound to the authenticated user's assignment.
    """
    if not current_user.state or not current_user.district or not current_user.ward:
        # If head admin or missing ward, use placeholder or reject depending on strictness.
        if current_user.role != "head_admin":
            raise HTTPException(
                status_code=400,
                detail="Your account must have a state, district, and ward assigned to submit a survey."
            )

    survey_id = f"SRV-{uuid.uuid4().hex[:8].upper()}"

    data = {
        "survey_id": survey_id,
        "patient_reference": payload.patient_reference,
        "asha_worker_id": current_user.id,
        "state": current_user.state or "GLOBAL",
        "district": current_user.district or "GLOBAL",
        "ward": current_user.ward or "GLOBAL",
        "household_info": payload.household_info,
        "beneficiary_counts": payload.beneficiary_counts,
        "children_screened": payload.children_screened,
        "high_risk_cases": payload.high_risk_cases,
        "observations": payload.observations
    }

    survey = create_ward_survey(db, data)
    return {
        "success": True,
        "message": "Ward survey submitted successfully.",
        "survey_id": survey.survey_id
    }


@router.get("")
def list_ward_surveys(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """
    List ward surveys. 
    Scope is perfectly isolated via SQL query inside the database CRUD layer.
    """
    surveys = get_ward_surveys(db, current_user)
    return {
        "success": True,
        "count": len(surveys),
        "data": [
            {
                "survey_id": s.survey_id,
                "patient_reference": s.patient_reference,
                "asha_worker_id": s.asha_worker_id,
                "state": s.state,
                "district": s.district,
                "ward": s.ward,
                "children_screened": s.children_screened,
                "high_risk_cases": s.high_risk_cases,
                "created_at": s.created_at.isoformat()
            }
            for s in surveys
        ]
    }


@router.get("/{survey_id}")
def get_survey(
    survey_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Get a specific ward survey with scope enforcement."""
    survey = get_ward_survey_by_id(db, survey_id)
    if not survey:
        raise HTTPException(status_code=404, detail="Survey not found.")

    user_role = current_user.role
    user_district = getattr(current_user, "district", None)

    if user_role in ("parent", "individual", "guide"):
        raise HTTPException(status_code=403, detail="Access denied.")
    elif user_role != "head_admin" and user_district and survey.district:
        if survey.district.strip().lower() != user_district.strip().lower():
            raise HTTPException(status_code=403, detail="Survey is outside your geographic scope.")

    return {
        "success": True,
        "survey": {
            "survey_id": survey.survey_id,
            "patient_reference": survey.patient_reference,
            "asha_worker_id": survey.asha_worker_id,
            "state": survey.state,
            "district": survey.district,
            "ward": survey.ward,
            "household_info": survey.household_info,
            "beneficiary_counts": survey.beneficiary_counts,
            "children_screened": survey.children_screened,
            "high_risk_cases": survey.high_risk_cases,
            "observations": survey.observations,
            "created_at": survey.created_at.isoformat()
        }
    }

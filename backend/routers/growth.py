from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, timezone

from database.connection import get_db
from database.crud import (
    get_prediction_by_case_id,
    create_growth_measurement,
    get_growth_measurements_by_case_id,
    delete_growth_measurement as delete_m_db,
    create_growth_followup,
    get_growth_followups_by_case_id
)
from nutrition.zscore_calculator import calculate_who_z_scores
from services.growth_service import calculate_age_at_measurement, evaluate_longitudinal_growth
from services.notification_service import process_growth_alert_event
from nutrition.growth_pdf_generator import generate_growth_report_pdf
from dependencies import require_any_authenticated
from database.models import User, ChildPrediction

router = APIRouter(prefix="/growth", tags=["Growth Monitoring"])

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


class RecordGrowthMeasurementSchema(BaseModel):
    weight_kg: float = Field(..., gt=0, description="Weight in kilograms")
    height_cm: float = Field(..., gt=0, description="Height in centimeters")
    muac_cm: Optional[float] = Field(None, description="Mid-Upper Arm Circumference in cm")
    head_circumference_cm: Optional[float] = None
    measurement_date: Optional[str] = None
    notes: Optional[str] = None
    recorded_by: Optional[str] = "Healthcare Worker"


class ScheduleFollowUpSchema(BaseModel):
    follow_up_date: str = Field(..., description="YYYY-MM-DD")
    reason: Optional[str] = "Growth Monitoring Follow-up"
    priority: Optional[str] = "Routine"
    notes: Optional[str] = None
    scheduled_by: Optional[str] = "Healthcare Worker"


@router.post("/{case_id}")
def record_growth_measurement(
    case_id: str,
    payload: RecordGrowthMeasurementSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Record a new growth measurement for a child."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Child case record not found."})
    verify_case_access(child, current_user)

    m_date = payload.measurement_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    b_date = child.created_at.strftime("%Y-%m-%d") if child.created_at else m_date
    age_m = calculate_age_at_measurement(child.age_months or 24.0, b_date, m_date)

    sex_code = 1 if (child.gender and child.gender.lower() in ["male", "m", "boy"]) else 2
    z_scores = calculate_who_z_scores(age_m, sex_code, payload.weight_kg, payload.height_cm)
    bmi_val = round(payload.weight_kg / ((payload.height_cm / 100.0) ** 2), 2) if payload.height_cm > 0 else None

    existing_ms = get_growth_measurements_by_case_id(db, case_id)
    m_dict_list = [{"weight_kg": m.weight_kg, "height_cm": m.height_cm, "muac_cm": m.muac_cm, "measurement_date": m.measurement_date, "whz": m.whz} for m in existing_ms]
    m_dict_list.append({"weight_kg": payload.weight_kg, "height_cm": payload.height_cm, "muac_cm": payload.muac_cm, "measurement_date": m_date, "whz": z_scores["hw71"]})

    eval_result = evaluate_longitudinal_growth(m_dict_list)

    data = {
        "case_id": case_id,
        "measurement_date": m_date,
        "age_months": age_m,
        "weight_kg": payload.weight_kg,
        "height_cm": payload.height_cm,
        "muac_cm": payload.muac_cm,
        "head_circumference_cm": payload.head_circumference_cm,
        "bmi": bmi_val,
        "haz": z_scores["hw70"],
        "whz": z_scores["hw71"],
        "waz": z_scores["hw72"],
        "growth_status": eval_result["status"],
        "notes": payload.notes,
        "recorded_by": payload.recorded_by
    }

    record = create_growth_measurement(db, data)
    process_growth_alert_event(db, case_id=case_id, growth_status=eval_result["status"], child_name=child.person_name)

    return {
        "success": True,
        "message": "Growth measurement recorded successfully.",
        "measurement": {
            "id": record.id,
            "case_id": record.case_id,
            "measurement_date": record.measurement_date,
            "age_months": record.age_months,
            "weight_kg": record.weight_kg,
            "height_cm": record.height_cm,
            "muac_cm": record.muac_cm,
            "bmi": record.bmi,
            "haz": record.haz,
            "whz": record.whz,
            "waz": record.waz,
            "growth_status": record.growth_status
        },
        "longitudinal_summary": eval_result
    }


@router.get("/{case_id}/history")
def get_growth_history(
    case_id: str, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Fetch all longitudinal growth measurements recorded for a child."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": f"Child case {case_id} not found."})
    verify_case_access(child, current_user)

    records = get_growth_measurements_by_case_id(db, case_id)
    return {
        "success": True,
        "case_id": case_id,
        "child_name": child.person_name,
        "total_records": len(records),
        "measurements": [
            {
                "id": r.id,
                "measurement_date": r.measurement_date,
                "age_months": r.age_months,
                "weight_kg": r.weight_kg,
                "height_cm": r.height_cm,
                "muac_cm": r.muac_cm,
                "bmi": r.bmi,
                "haz": r.haz,
                "whz": r.whz,
                "waz": r.waz,
                "growth_status": r.growth_status,
                "recorded_by": r.recorded_by
            }
            for r in records
        ]
    }


@router.get("/{case_id}/summary")
def get_growth_summary(
    case_id: str, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Get complete growth analytics summary."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": f"Child case {case_id} not found."})
    verify_case_access(child, current_user)

    records = get_growth_measurements_by_case_id(db, case_id)
    ms_list = [{
        "measurement_date": r.measurement_date,
        "age_months": r.age_months,
        "weight_kg": r.weight_kg,
        "height_cm": r.height_cm,
        "muac_cm": r.muac_cm,
        "bmi": r.bmi,
        "haz": r.haz,
        "whz": r.whz,
        "waz": r.waz,
        "growth_status": r.growth_status
    } for r in records]

    if not ms_list:
        weight_fallback = getattr(child, "weight_kg", None)
        height_fallback = getattr(child, "height_cm", None)
        bmi_fallback = round(weight_fallback / ((height_fallback / 100.0) ** 2), 2) if (weight_fallback is not None and height_fallback is not None and height_fallback > 0) else None
        baseline_m = {
            "measurement_date": child.created_at.strftime("%Y-%m-%d") if child.created_at else None,
            "age_months": child.age_months or 24.0,
            "weight_kg": weight_fallback,
            "height_cm": height_fallback,
            "muac_cm": getattr(child, "muac_cm", None) if hasattr(child, "muac_cm") else None,
            "bmi": bmi_fallback,
            "haz": child.height_z,
            "whz": child.weight_height_z,
            "waz": child.weight_age_z,
            "growth_status": child.risk_category or "Baseline Record"
        }
        ms_list.append(baseline_m)

    eval_result = evaluate_longitudinal_growth(ms_list)
    return {
        "success": True,
        "case_id": case_id,
        "child_name": child.person_name,
        "gender": child.gender,
        "baseline_age_months": child.age_months,
        "risk_category": child.risk_category,
        "summary": eval_result,
        "latest_measurement": ms_list[-1] if ms_list else None
    }


@router.delete("/measurement/{measurement_id}")
def delete_measurement(
    measurement_id: int, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Delete a growth measurement by ID."""
    from database.crud import get_latest_growth_measurement
    # This requires fetching the actual measurement to get the case_id first
    record = db.query(GrowthMeasurementRecord).filter(GrowthMeasurementRecord.id == measurement_id).first() if "GrowthMeasurementRecord" in globals() else None
    if not record:
        from database.models import GrowthMeasurementRecord
        record = db.query(GrowthMeasurementRecord).filter(GrowthMeasurementRecord.id == measurement_id).first()
    if not record:
        raise HTTPException(status_code=404, detail=f"Measurement {measurement_id} not found.")
    
    child = get_prediction_by_case_id(db, record.case_id)
    if child:
        verify_case_access(child, current_user)
        
    success = delete_m_db(db, measurement_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Measurement {measurement_id} not found.")
    return {"success": True, "message": f"Measurement {measurement_id} deleted."}


@router.post("/{case_id}/followup")
def schedule_followup(
    case_id: str, 
    payload: ScheduleFollowUpSchema, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Schedule a follow-up appointment for a child."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail=f"Child case {case_id} not found.")
    verify_case_access(child, current_user)

    data = {
        "case_id": case_id,
        "follow_up_date": payload.follow_up_date,
        "reason": payload.reason,
        "priority": payload.priority,
        "status": "Scheduled",
        "notes": payload.notes,
        "scheduled_by": payload.scheduled_by
    }
    followup = create_growth_followup(db, data)
    return {"success": True, "message": "Follow-up scheduled.", "followup_id": followup.id}


@router.get("/{case_id}/followups")
def list_followups(
    case_id: str, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """List all scheduled follow-ups for a child."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail=f"Child case {case_id} not found.")
    verify_case_access(child, current_user)
    records = get_growth_followups_by_case_id(db, case_id)
    return {
        "success": True,
        "case_id": case_id,
        "followups": [
            {
                "id": r.id,
                "follow_up_date": r.follow_up_date,
                "reason": r.reason,
                "priority": r.priority,
                "status": r.status,
                "notes": r.notes
            }
            for r in records
        ]
    }


@router.get("/{case_id}/pdf")
def download_growth_report_pdf(
    case_id: str, 
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated)
):
    """Generate and download a printable PDF Child Growth Report."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Child case record not found."})
    verify_case_access(child, current_user)

    records = get_growth_measurements_by_case_id(db, case_id)
    ms_list = [{
        "measurement_date": r.measurement_date,
        "age_months": r.age_months,
        "weight_kg": r.weight_kg,
        "height_cm": r.height_cm,
        "muac_cm": r.muac_cm,
        "bmi": r.bmi,
        "haz": r.haz,
        "whz": r.whz,
        "waz": r.waz,
        "growth_status": r.growth_status
    } for r in records]

    child_dict = {
        "person_name": child.person_name or "Registered Child",
        "case_id": child.case_id,
        "gender": child.gender,
        "age_months": child.age_months,
        "risk_category": child.risk_category,
        "intervention": child.intervention,
        "district": child.district,
        "confidence": child.confidence
    }

    eval_result = evaluate_longitudinal_growth(ms_list)
    pdf_bytes = generate_growth_report_pdf(child_dict, ms_list, eval_result)

    filename = f"NutriMap_Growth_Report_{case_id}.pdf"
    headers = {"Content-Disposition": f"attachment; filename={filename}"}
    return Response(content=pdf_bytes, media_type="application/pdf", headers=headers)

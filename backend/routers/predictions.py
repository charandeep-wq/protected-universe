import uuid
import pandas as pd
from typing import Literal, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, Header
from pydantic import BaseModel, Field, AliasChoices
from sqlalchemy.orm import Session

from database.connection import get_db
from database.crud import (
    create_prediction,
    get_predictions,
    get_prediction_by_case_id
)
from nutrition.recommendations import (
    get_food_recommendation,
    get_risk_explanation,
    get_asha_action_plan,
    get_follow_up_plan,
)
from nutrition.zscore_calculator import calculate_who_z_scores
from services.ml_service import ml_service, get_canonical_risk_name
from services.notification_service import process_risk_prediction_event
from dependencies import get_current_user, require_any_authenticated, require_asha_or_above
from database.models import User

router = APIRouter(tags=["Prediction Engine"])

EXPECTED_RF_FEATURES = ["b19", "b4", "hw70", "hw71", "hw72", "v106", "v190", "v012"]
EXPECTED_XGB_FEATURES = ["b19", "b4", "hw70", "hw71", "hw72", "v106", "v190", "v012", "malnutrition_risk"]


class RiskPredictionData(BaseModel):
    b19: Optional[float] = Field(default=None, validation_alias=AliasChoices("b19", "age_months", "ageMonths"))
    b4: Optional[int] = Field(default=None, validation_alias=AliasChoices("b4", "sex_code", "sexCode"))
    hw70: Optional[float] = Field(default=None, validation_alias=AliasChoices("hw70", "height_z", "heightZ"))
    hw71: Optional[float] = Field(default=None, validation_alias=AliasChoices("hw71", "weight_height_z", "weightHeightZ"))
    hw72: Optional[float] = Field(default=None, validation_alias=AliasChoices("hw72", "weight_age_z", "weightAgeZ"))
    v106: Optional[int] = Field(default=None, validation_alias=AliasChoices("v106", "mother_education", "motherEducation"))
    v190: Optional[int] = Field(default=None, validation_alias=AliasChoices("v190", "wealth_index", "wealthIndex"))
    v012: Optional[int] = Field(default=None, validation_alias=AliasChoices("v012", "mother_age", "motherAge"))
    age: Optional[float] = None
    gender: Optional[str] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    dietary_diversity: Optional[float] = None
    sanitation: Optional[str] = None


class PersonPredictionData(BaseModel):
    child_name: Optional[str] = Field(default=None, validation_alias=AliasChoices("child_name", "childName", "name"))
    person_type: Literal["Child", "Woman", "Man"] = Field(default="Child", validation_alias=AliasChoices("person_type", "personType", "type"))
    age: Optional[float] = Field(default=None, validation_alias=AliasChoices("age", "ageYears"))
    gender: Optional[str] = Field(default=None, validation_alias=AliasChoices("gender", "sex"))
    state: Optional[str] = None
    district: Optional[str] = None
    ward: Optional[str] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    muac: Optional[float] = None
    hemoglobin: Optional[float] = None
    dietary_diversity: Optional[float] = None
    sanitation: Optional[str] = None
    pregnancy_status: Optional[str] = None
    occupation: Optional[str] = None
    b19: Optional[float] = Field(default=None, validation_alias=AliasChoices("b19", "age_months", "ageMonths"))
    b4: Optional[int] = Field(default=None, validation_alias=AliasChoices("b4", "sex_code", "sexCode"))
    hw70: Optional[float] = Field(default=None, validation_alias=AliasChoices("hw70", "height_z", "heightZ"))
    hw71: Optional[float] = Field(default=None, validation_alias=AliasChoices("hw71", "weight_height_z", "weightHeightZ"))
    hw72: Optional[float] = Field(default=None, validation_alias=AliasChoices("hw72", "weight_age_z", "weightAgeZ"))
    v106: Optional[int] = Field(default=None, validation_alias=AliasChoices("v106", "mother_education", "motherEducation"))
    v190: Optional[int] = Field(default=None, validation_alias=AliasChoices("v190", "wealth_index", "wealthIndex"))
    v012: Optional[int] = Field(default=None, validation_alias=AliasChoices("v012", "mother_age", "motherAge"))


def build_rf_input(child: PersonPredictionData | RiskPredictionData) -> pd.DataFrame:
    b19 = child.b19
    if b19 is None and child.age is not None:
        person_type = getattr(child, "person_type", "Child")
        if person_type == "Child" or child.age <= 5.0:
            b19 = float(child.age) * 12.0 if child.age <= 5.0 else float(child.age)
        else:
            b19 = float(child.age)
    if b19 is not None:
        b19 = max(0.0, min(120.0, float(b19)))

    b4 = child.b4
    if b4 is None and child.gender is not None:
        gender_str = str(child.gender).strip().lower()
        if gender_str in ["male", "boy", "m", "1"]:
            b4 = 1
        elif gender_str in ["female", "girl", "f", "2"]:
            b4 = 2

    v106 = child.v106
    if v106 is None and child.dietary_diversity is not None:
        v106 = int(max(0, min(3, child.dietary_diversity)))

    v190 = child.v190
    if v190 is None and getattr(child, "sanitation", None) is not None:
        v190 = 1 if str(child.sanitation).lower() == "poor" else 3

    v012 = child.v012 or 25  # default baseline mother age
    hw70 = child.hw70
    hw71 = child.hw71
    hw72 = child.hw72

    if (hw70 is None or hw71 is None or hw72 is None) and (child.weight is not None and child.height is not None and b19 is not None and b4 is not None):
        computed_z = calculate_who_z_scores(age_months=b19, sex_code=b4, weight_kg=child.weight, height_cm=child.height)
        hw70 = hw70 or computed_z["hw70"]
        hw71 = hw71 or computed_z["hw71"]
        hw72 = hw72 or computed_z["hw72"]

    # Fill default fallbacks if missing
    values = {
        "b19": b19 if b19 is not None else 24.0,
        "b4": b4 if b4 is not None else 1,
        "hw70": hw70 if hw70 is not None else 0.0,
        "hw71": hw71 if hw71 is not None else 0.0,
        "hw72": hw72 if hw72 is not None else 0.0,
        "v106": v106 if v106 is not None else 1,
        "v190": v190 if v190 is not None else 3,
        "v012": v012 if v012 is not None else 25,
    }
    return pd.DataFrame([values])[EXPECTED_RF_FEATURES]


def get_prediction_explainability(risk_input_row: pd.Series, risk_label: str, intervention: str) -> Dict[str, Any]:
    """Generates deterministic explainability for prediction and intervention rationale."""
    hw70 = float(risk_input_row.get("hw70", 0.0))
    hw71 = float(risk_input_row.get("hw71", 0.0))
    hw72 = float(risk_input_row.get("hw72", 0.0))
    v190 = int(risk_input_row.get("v190", 3))
    v106 = int(risk_input_row.get("v106", 1))

    top_contributors = []
    if hw71 < -3.0:
        top_contributors.append({"indicator": "Severe Wasting (SAM)", "severity": "CRITICAL", "detail": f"Weight-for-Height Z-score: {hw71:.2f} (Below -3 SD)"})
    elif hw71 < -2.0:
        top_contributors.append({"indicator": "Moderate Wasting (MAM)", "severity": "HIGH", "detail": f"Weight-for-Height Z-score: {hw71:.2f} (Below -2 SD)"})

    if hw70 < -3.0:
        top_contributors.append({"indicator": "Severe Stunting", "severity": "CRITICAL", "detail": f"Height-for-Age Z-score: {hw70:.2f} (Below -3 SD)"})
    elif hw70 < -2.0:
        top_contributors.append({"indicator": "Moderate Stunting", "severity": "HIGH", "detail": f"Height-for-Age Z-score: {hw70:.2f} (Below -2 SD)"})

    if hw72 < -2.0:
        top_contributors.append({"indicator": "Underweight", "severity": "HIGH", "detail": f"Weight-for-Age Z-score: {hw72:.2f} (Below -2 SD)"})

    if v190 <= 2:
        top_contributors.append({"indicator": "Low Household Wealth Index", "severity": "MEDIUM", "detail": "Socio-economic vulnerability factor"})

    if v106 == 0:
        top_contributors.append({"indicator": "Low Maternal Education", "severity": "MEDIUM", "detail": "Dietary awareness and maternal health factor"})

    if not top_contributors:
        top_contributors.append({"indicator": "Normal Growth Profile", "severity": "LOW", "detail": "Anthrometric measurements within WHO standard reference ranges"})

    # Intervention rationale
    if "Referral" in intervention or "Hospital" in intervention or "Therapeutic" in intervention:
        why_intervention = "Recommended urgent clinical referral and specialized therapeutic feeding due to severe acute malnutrition (SAM) indicators requiring immediate medical attention."
    elif "Supplementary" in intervention or "ICDS" in intervention:
        why_intervention = "Recommended ICDS supplementary nutrition and micronutrient fortification to address moderate growth deficits and prevent progression to severe malnutrition."
    elif "Counselling" in intervention:
        why_intervention = "Recommended Anganwadi diet diversity counselling and maternal infant feeding education to improve nutritional intake."
    else:
        why_intervention = "Recommended routine growth monitoring and periodic health screening to maintain healthy child growth status."

    return {
        "why_high_risk": top_contributors,
        "why_intervention": why_intervention
    }


@router.post("/predict-risk")
def predict_malnutrition_risk(
    child: RiskPredictionData,
    current_user: User = Depends(require_any_authenticated),
):
    """Run Random Forest risk prediction from input parameters. Requires authentication."""
    try:
        risk_input = build_rf_input(child)
        res = ml_service.predict_risk(risk_input)
        explainability = get_prediction_explainability(risk_input.iloc[0], res["predicted_risk"], "Growth Monitoring")

        return {
            "success": True,
            "model": "Random Forest Malnutrition Risk Prediction Model",
            "predicted_risk": res["predicted_risk"],
            "confidence_percentage": res["confidence"],
            "model_confidence": res["confidence"],
            "risk_probabilities": res["probabilities"],
            "explainability": explainability,
            "features_used": {col: float(risk_input.iloc[0][col]) for col in EXPECTED_RF_FEATURES}
        }
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(status_code=500, detail={"success": False, "message": "Risk prediction failed.", "error": str(error)})


@router.post("/predict")
def predict_intervention(
    child: PersonPredictionData,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated),
):
    """Full prediction pipeline: Risk assessment + Intervention recommendation. Requires authentication."""
    try:
        risk_input = build_rf_input(child)
        risk_res = ml_service.predict_risk(risk_input)
        risk_label = risk_res["predicted_risk"]

        # Risk numeric code for XGBoost input
        risk_code_map = {"Low Risk": 0, "Moderate Risk": 1, "High Risk": 2}
        risk_code = risk_code_map.get(risk_label, 1)

        xgb_input = risk_input.copy()
        xgb_input["malnutrition_risk"] = risk_code

        pred_class, recommended_intervention, intervention_conf = ml_service.predict_intervention(xgb_input[EXPECTED_XGB_FEATURES])

        age_months = risk_input.iloc[0]["b19"]
        hw70 = risk_input.iloc[0]["hw70"]
        hw71 = risk_input.iloc[0]["hw71"]

        food_rec = get_food_recommendation(
            state=child.state,
            risk=risk_label,
            gender=child.gender or "",
            age=child.age or 0,
            person_type=child.person_type
        )
        explanation = get_risk_explanation(risk_label)
        asha_plan = get_asha_action_plan(risk_label)
        followup_plan = get_follow_up_plan(risk_label)
        explainability = get_prediction_explainability(risk_input.iloc[0], risk_label, recommended_intervention)

        case_id = f"CASE-{uuid.uuid4().hex[:8].upper()}"

        db_payload = {
            "case_id": case_id,
            "person_type": child.person_type,
            "person_name": child.child_name,
            "age": child.age,
            "state": child.state,
            "district": child.district,
            "ward": child.ward,
            "age_months": age_months,
            "gender": child.gender,
            "weight_kg": child.weight,
            "height_cm": child.height,
            "height_z": hw70,
            "weight_height_z": hw71,
            "weight_age_z": risk_input.iloc[0]["hw72"],
            "risk_category": risk_label,
            "confidence": risk_res["confidence"],
            "intervention": recommended_intervention,
            "predicted_class": pred_class,
            "created_by_user_id": getattr(current_user, "id", None),
        }
        saved_prediction = create_prediction(db, db_payload)
        process_risk_prediction_event(db, saved_prediction)

        # Create initial growth measurement if weight and height provided
        if child.weight and child.height:
            try:
                from database.crud import create_growth_measurement
                from datetime import datetime, timezone
                now_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
                bmi_val = round(child.weight / ((child.height / 100.0) ** 2), 2) if child.height > 0 else None
                create_growth_measurement(db, {
                    "case_id": case_id,
                    "measurement_date": now_str,
                    "age_months": age_months or 24.0,
                    "weight_kg": child.weight,
                    "height_cm": child.height,
                    "muac_cm": child.muac,
                    "bmi": bmi_val,
                    "haz": hw70,
                    "whz": hw71,
                    "waz": risk_input.iloc[0]["hw72"],
                    "growth_status": risk_label,
                    "notes": "Initial Screening Baseline",
                    "recorded_by": "System Registration"
                })
            except Exception as e:
                print(f"[Growth Baseline Warning] Could not create baseline growth measurement: {e}")

        return {
            "success": True,
            "case_id": case_id,
            "person_type": child.person_type,
            "person_name": child.child_name,
            "risk_prediction": {
                "predicted_risk": risk_label,
                "confidence": risk_res["confidence"],
                "probabilities": risk_res["probabilities"]
            },
            "intervention_recommendation": {
                "recommended_intervention": recommended_intervention,
                "confidence": intervention_conf,
                "predicted_class": pred_class,
                "why_intervention": explainability["why_intervention"]
            },
            "why_high_risk": explainability["why_high_risk"],
            "nutrition_plan": food_rec,
            "risk_explanation": explanation,
            "asha_action_plan": asha_plan,
            "follow_up_plan": followup_plan
        }
    except Exception as error:
        raise HTTPException(status_code=500, detail={"success": False, "message": "Complete prediction pipeline failed.", "error": str(error)})


from fastapi import APIRouter, Depends, HTTPException, status, Query


@router.get("/predictions")
def get_all_predictions(
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated),
):
    """Fetch prediction records. Scope-filtered per authenticated user."""
    # The database crud layer handles SQL-level isolation correctly based on user role
    records = get_predictions(db, current_user=current_user)

    if search:
        q = search.strip().lower()
        records = [
            r for r in records
            if (r.case_id and q in r.case_id.lower())
            or (r.person_name and q in r.person_name.lower())
            or (r.district and q in r.district.lower())
        ]
    return {
        "success": True,
        "total_records": len(records),
        "predictions": [
            {
                "id": r.id,
                "case_id": r.case_id,
                "person_type": r.person_type,
                "person_name": r.person_name,
                "age_months": r.age_months,
                "gender": r.gender,
                "weight_kg": getattr(r, "weight_kg", None),
                "height_cm": getattr(r, "height_cm", None),
                "state": r.state,
                "district": r.district,
                "ward": r.ward,
                "risk_category": r.risk_category,
                "confidence": r.confidence,
                "intervention": r.intervention,
                "created_at": r.created_at.isoformat() if r.created_at else None
            }
            for r in records
        ]
    }


@router.get("/predictions/{case_id}")
def get_prediction_by_case(
    case_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_any_authenticated),
):
    """Fetch prediction details by case ID. IDOR-protected."""
    rec = get_prediction_by_case_id(db, case_id)
    if not rec:
        raise HTTPException(status_code=404, detail=f"Case ID {case_id} not found.")

    # IDOR / ownership / geographic scope check:
    user_role = current_user.role
    user_district = getattr(current_user, "district", None)

    if user_role in ("parent", "individual", "guide"):
        if rec.created_by_user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. You can only view your own child's records.",
            )
    elif user_role != "head_admin" and user_district and rec.district:
        if rec.district.strip().lower() != user_district.strip().lower():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. This case record is outside your geographic scope.",
            )

    return {
        "success": True,
        "prediction": {
            "id": rec.id,
            "case_id": rec.case_id,
            "person_type": rec.person_type,
            "person_name": rec.person_name,
            "age_months": rec.age_months,
            "gender": rec.gender,
            "weight_kg": getattr(rec, "weight_kg", None),
            "height_cm": getattr(rec, "height_cm", None),
            "state": rec.state,
            "district": rec.district,
            "ward": rec.ward,
            "risk_category": rec.risk_category,
            "confidence": rec.confidence,
            "intervention": rec.intervention,
            "created_at": rec.created_at.isoformat() if rec.created_at else None
        }
    }

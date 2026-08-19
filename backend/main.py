# ==========================================================
# NUTRIMAP - MALNUTRITION RISK & INTERVENTION API
# ==========================================================

import os
import uuid
import json
from typing import Literal, Any
from datetime import datetime, timezone



import joblib
import pandas as pd

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response

from fastapi.staticfiles import StaticFiles

from pydantic import BaseModel, Field, AliasChoices, field_validator

from sqlalchemy import text
from sqlalchemy.orm import Session

from starlette.middleware.base import BaseHTTPMiddleware


# ==========================================================
# NUTRITION MODULES
# ==========================================================

from nutrition.recommendations import (
    get_food_recommendation,
    get_risk_explanation,
    get_asha_action_plan,
    get_follow_up_plan,
)
from nutrition.zscore_calculator import calculate_who_z_scores


# ==========================================================
# AUTHENTICATION
# ==========================================================

from auth import router as auth_router
from routers.notifications import router as notifications_router
from services.notification_service import (
    process_risk_prediction_event,
    process_nutrition_plan_event,
    process_growth_alert_event
)


# ==========================================================
# DATABASE
# ==========================================================

from nutrition.planner_engine import generate_nutrition_plan_for_child

from database.connection import engine, get_db

from database.crud import (
    create_prediction,
    get_predictions,
    get_prediction_by_case_id,
    create_nutrition_plan,
    get_nutrition_plans,
    get_nutrition_plan_by_case_id,
    delete_nutrition_plan,
)

from database.models import Base



# ==========================================================
# PROJECT PATHS
# ==========================================================

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

STATIC_DIR = os.path.join(
    BASE_DIR,
    "static"
)

MODEL_DIR = os.path.join(
    BASE_DIR,
    "saved_models"
)


# ==========================================================
# MODEL PATHS
# ==========================================================

MODEL_PATH = os.path.join(
    MODEL_DIR,
    "xgboost_model.pkl"
)

RANDOM_FOREST_MODEL_PATH = os.path.join(
    MODEL_DIR,
    "random_forest_model.pkl"
)

RISK_MAPPING_PATH = os.path.join(
    MODEL_DIR,
    "risk_mapping.pkl"
)

INTERVENTION_MAPPING_PATH = os.path.join(
    MODEL_DIR,
    "intervention_mapping.pkl"
)

FEATURE_COLUMNS_PATH = os.path.join(
    MODEL_DIR,
    "feature_columns.pkl"
)

MODEL_INFO_PATH = os.path.join(
    MODEL_DIR,
    "model_info.pkl"
)


# ==========================================================
# CHECK REQUIRED MODEL FILES
# ==========================================================

required_files = [
    MODEL_PATH,
    RANDOM_FOREST_MODEL_PATH,
    RISK_MAPPING_PATH,
    INTERVENTION_MAPPING_PATH,
    FEATURE_COLUMNS_PATH,
]

for file_path in required_files:

    if not os.path.exists(file_path):

        raise FileNotFoundError(
            "Required model file was not found:\n"
            f"{file_path}"
        )


# ==========================================================
# LOAD MODELS
# ==========================================================

model = joblib.load(
    MODEL_PATH
)

random_forest_model = joblib.load(
    RANDOM_FOREST_MODEL_PATH
)

risk_mapping = joblib.load(
    RISK_MAPPING_PATH
)

intervention_mapping = joblib.load(
    INTERVENTION_MAPPING_PATH
)

feature_columns = joblib.load(
    FEATURE_COLUMNS_PATH
)


# ==========================================================
# LOAD OPTIONAL MODEL INFORMATION
# ==========================================================

model_info = {}

if os.path.exists(MODEL_INFO_PATH):

    model_info = joblib.load(
        MODEL_INFO_PATH
    )


# ==========================================================
# EXPECTED FEATURES
# ==========================================================

EXPECTED_RF_FEATURES = [
    "b19",
    "b4",
    "hw70",
    "hw71",
    "hw72",
    "v106",
    "v190",
    "v012",
]


EXPECTED_XGB_FEATURES = [
    "b19",
    "b4",
    "hw70",
    "hw71",
    "hw72",
    "v106",
    "v190",
    "v012",
    "malnutrition_risk",
]


# ==========================================================
# FASTAPI APPLICATION
# ==========================================================

app = FastAPI(
    title="NutriMap Malnutrition Prediction API",

    description=(
        "AI-assisted malnutrition risk prediction "
        "and nutrition intervention recommendation API."
    ),

    version="1.0.0",
)


# ==========================================================
# AUTHENTICATION ROUTER
# ==========================================================

from routers.risk_map import router as risk_map_router

app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
)

app.include_router(
    risk_map_router
)

app.include_router(
    notifications_router
)



# ==========================================================
# SECURITY HEADERS
# ==========================================================

class SecurityHeadersMiddleware(
    BaseHTTPMiddleware
):

    async def dispatch(
        self,
        request,
        call_next
    ):

        response = await call_next(
            request
        )

        response.headers[
            "Cross-Origin-Opener-Policy"
        ] = "same-origin-allow-popups"

        return response


app.add_middleware(
    SecurityHeadersMiddleware
)


# ==========================================================
# CORS
# ==========================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",

        "http://localhost:5174",
        "http://127.0.0.1:5174",

        "http://localhost:5175",
        "http://127.0.0.1:5175",

        "http://localhost:5176",
        "http://127.0.0.1:5176",

        "http://localhost:5177",
        "http://127.0.0.1:5177",

        "http://localhost:5178",
        "http://127.0.0.1:5178",
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


from database.models import (
    Base,
    ChildPrediction,
    MalnutritionCaseRecord,
    User,
    NutritionPlanRecord,
    GrowthMeasurementRecord,
    GrowthFollowUpRecord,
    WardMaster,
    WardDemographics,
    NFHS5DistrictIndicators,
    WardRiskData,
    Notification
)

Base.metadata.create_all(
    bind=engine
)



# ==========================================================
# STATIC FILES
# ==========================================================

if os.path.exists(STATIC_DIR):

    app.mount(
        "/static",
        StaticFiles(
            directory=STATIC_DIR
        ),
        name="static"
    )


# ==========================================================
# FAVICON
# ==========================================================

@app.get(
    "/favicon.ico",
    include_in_schema=False
)
def favicon():

    favicon_path = os.path.join(
        STATIC_DIR,
        "favicon.ico"
    )

    if not os.path.exists(
        favicon_path
    ):

        raise HTTPException(
            status_code=404,
            detail="Favicon not found"
        )

    return FileResponse(
        favicon_path
    )


# ==========================================================
# STARTUP INFORMATION
# ==========================================================

print("\n" + "=" * 70)

print(
    "NUTRIMAP MALNUTRITION "
    "PREDICTION API"
)

print("=" * 70)

print(
    "\nXGBoost intervention model "
    "loaded successfully."
)

print(
    "Random Forest risk model "
    "loaded successfully."
)

print(
    "Risk mapping loaded successfully."
)

print(
    "Intervention mapping loaded successfully."
)

print(
    "Feature columns loaded successfully."
)

print(
    f"\nXGBoost input features: "
    f"{len(feature_columns)}"
)

print(
    f"XGBoost classes: "
    f"{list(model.classes_)}"
)

print(
    f"Random Forest features: "
    f"{len(EXPECTED_RF_FEATURES)}"
)

print(
    f"Random Forest classes: "
    f"{list(random_forest_model.classes_)}"
)

print(
    "\nRisk mapping:"
)

print(
    risk_mapping
)

print(
    "\nIntervention mapping:"
)

print(
    intervention_mapping
)

print(
    "\nXGBoost feature columns:"
)

print(
    list(feature_columns)
)

print(
    "\nAPI is ready."
)

print("=" * 70)
# ==========================================================
# PERSON PREDICTION INPUT MODEL
# ==========================================================

class PersonPredictionData(BaseModel):

    # ======================================================
    # BASIC INFORMATION
    # ======================================================

    child_name: str | None = Field(
        default=None,
        validation_alias=AliasChoices(
            "child_name",
            "childName",
            "name"
        )
    )

    person_type: Literal[
        "Child",
        "Woman",
        "Man"
    ] = Field(
        default="Child",
        validation_alias=AliasChoices(
            "person_type",
            "personType",
            "type"
        )
    )

    age: float | None = Field(
        default=None,
        validation_alias=AliasChoices(
            "age",
            "ageYears"
        )
    )

    gender: str | None = Field(
        default=None,
        validation_alias=AliasChoices(
            "gender",
            "sex"
        )
    )


    # ======================================================
    # LOCATION
    # ======================================================

    state: str | None = None

    district: str | None = None

    ward: str | None = None


    # ======================================================
    # HEALTH INFORMATION
    # ======================================================

    weight: float | None = None

    height: float | None = None

    muac: float | None = None

    hemoglobin: float | None = None

    dietary_diversity: float | None = None

    sanitation: str | None = None


    # ======================================================
    # WOMAN SPECIFIC
    # ======================================================

    pregnancy_status: str | None = None


    # ======================================================
    # MAN SPECIFIC
    # ======================================================

    occupation: str | None = None


    # ======================================================
    # DHS / NFHS FEATURES
    # ======================================================

    b19: float | None = Field(
        default=None,
        ge=0,
        le=120,
        validation_alias=AliasChoices(
            "b19",
            "age_months",
            "ageMonths"
        ),
        description="Age in months"
    )

    b4: int | None = Field(
        default=None,
        ge=0,
        le=10,
        validation_alias=AliasChoices(
            "b4",
            "sex_code",
            "sexCode"
        ),
        description="Sex code"
    )

    hw70: float | None = Field(
        default=None,
        ge=-10,
        le=10,
        validation_alias=AliasChoices(
            "hw70",
            "height_z",
            "heightZ"
        ),
        description="Height-for-age Z-score"
    )

    hw71: float | None = Field(
        default=None,
        ge=-10,
        le=10,
        validation_alias=AliasChoices(
            "hw71",
            "weight_height_z",
            "weightHeightZ"
        ),
        description="Weight-for-height Z-score"
    )

    hw72: float | None = Field(
        default=None,
        ge=-10,
        le=10,
        validation_alias=AliasChoices(
            "hw72",
            "weight_age_z",
            "weightAgeZ"
        ),
        description="Weight-for-age Z-score"
    )

    v106: int | None = Field(
        default=None,
        ge=0,
        le=10,
        validation_alias=AliasChoices(
            "v106",
            "mother_education",
            "motherEducation"
        ),
        description="Mother education code"
    )

    v190: int | None = Field(
        default=None,
        ge=0,
        le=10,
        validation_alias=AliasChoices(
            "v190",
            "wealth_index",
            "wealthIndex"
        ),
        description="Household wealth index code"
    )

    v012: float | None = Field(
        default=None,
        ge=10,
        le=100,
        validation_alias=AliasChoices(
            "v012",
            "mother_age",
            "motherAge"
        ),
        description="Mother age in years"
    )


# ==========================================================
# RANDOM FOREST INPUT MODEL
# ==========================================================

class RiskPredictionData(BaseModel):

    child_name: str | None = Field(
        default=None,
        validation_alias=AliasChoices(
            "child_name",
            "childName",
            "name"
        )
    )

    person_type: Literal[
        "Child",
        "Woman",
        "Man"
    ] = Field(
        default="Child",
        validation_alias=AliasChoices(
            "person_type",
            "personType",
            "type"
        )
    )

    age: float | None = Field(
        default=None,
        validation_alias=AliasChoices(
            "age",
            "ageYears"
        )
    )

    gender: str | None = Field(
        default=None,
        validation_alias=AliasChoices(
            "gender",
            "sex"
        )
    )

    weight: float | None = None
    height: float | None = None
    muac: float | None = None
    hemoglobin: float | None = None
    dietary_diversity: float | None = None
    sanitation: str | None = None

    state: str | None = None
    district: str | None = None
    ward: str | None = None

    # ======================================================
    # RANDOM FOREST FEATURES (OPTIONAL - COMPUTED IF MISSING)
    # ======================================================

    b19: float | None = Field(
        default=None,
        ge=0,
        le=120,
        validation_alias=AliasChoices(
            "b19",
            "age_months",
            "ageMonths"
        ),
        description="Age in months"
    )

    b4: int | None = Field(
        default=None,
        ge=0,
        le=10,
        validation_alias=AliasChoices(
            "b4",
            "sex_code",
            "sexCode"
        ),
        description="Sex code"
    )

    hw70: float | None = Field(
        default=None,
        ge=-10,
        le=10,
        validation_alias=AliasChoices(
            "hw70",
            "height_z",
            "heightZ"
        ),
        description="Height-for-age Z-score"
    )

    hw71: float | None = Field(
        default=None,
        ge=-10,
        le=10,
        validation_alias=AliasChoices(
            "hw71",
            "weight_height_z",
            "weightHeightZ"
        ),
        description="Weight-for-height Z-score"
    )

    hw72: float | None = Field(
        default=None,
        ge=-10,
        le=10,
        validation_alias=AliasChoices(
            "hw72",
            "weight_age_z",
            "weightAgeZ"
        ),
        description="Weight-for-age Z-score"
    )

    v106: int | None = Field(
        default=None,
        ge=0,
        le=10,
        validation_alias=AliasChoices(
            "v106",
            "mother_education",
            "motherEducation"
        ),
        description="Mother education code"
    )

    v190: int | None = Field(
        default=None,
        ge=0,
        le=10,
        validation_alias=AliasChoices(
            "v190",
            "wealth_index",
            "wealthIndex"
        ),
        description="Household wealth index code"
    )

    v012: float | None = Field(
        default=None,
        ge=10,
        le=100,
        validation_alias=AliasChoices(
            "v012",
            "mother_age",
            "motherAge"
        ),
        description="Mother age in years"
    )

    # ==========================================================
# HELPER FUNCTIONS
# ==========================================================

def get_risk_mapping_value(
    risk_category: str
):
    """
    Convert risk category name into the
    numeric value expected by XGBoost.
    """

    if risk_category is None:
        return None

    normalized = str(
        risk_category
    ).strip().lower()

    for key, value in risk_mapping.items():

        if str(key).strip().lower() == normalized:

            return value

    return None


def get_canonical_risk_name(
    risk_category: str
):
    """
    Return the exact risk category name
    stored in risk_mapping.
    """

    if risk_category is None:
        return None

    normalized = str(
        risk_category
    ).strip().lower()

    for key in risk_mapping.keys():

        if str(key).strip().lower() == normalized:

            return key

    return None


def build_rf_input(
    child: PersonPredictionData | RiskPredictionData
):
    """
    Build the exact Random Forest input in training feature order.
    Extracts or computes all 8 features: b19, b4, hw70, hw71, hw72, v106, v190, v012.
    """
    # 1. Resolve b19 (Age in months)
    b19 = child.b19
    if b19 is None and child.age is not None:
        person_type = getattr(child, "person_type", "Child")
        if person_type == "Child" or child.age <= 5.0:
            b19 = float(child.age) * 12.0 if child.age <= 5.0 else float(child.age)
        else:
            b19 = float(child.age)
    if b19 is not None:
        b19 = max(0.0, min(120.0, float(b19)))

    # 2. Resolve b4 (Sex code: 1 = Male, 2 = Female)
    b4 = child.b4
    if b4 is None and child.gender is not None:
        gender_str = str(child.gender).strip().lower()
        if gender_str in ["male", "boy", "m", "1"]:
            b4 = 1
        elif gender_str in ["female", "girl", "f", "2"]:
            b4 = 2

    # 3. Resolve v106 (Mother education: 0..3)
    v106 = child.v106
    if v106 is None and child.dietary_diversity is not None:
        v106 = int(max(0, min(3, child.dietary_diversity)))

    # 4. Resolve v190 (Wealth index: 1..5)
    v190 = child.v190
    if v190 is None and getattr(child, "sanitation", None) is not None:
        v190 = 1 if str(child.sanitation).lower() == "poor" else 3

    # 5. Resolve v012 (Mother age: 10..100)
    v012 = child.v012

    # 6. Resolve Z-scores (hw70, hw71, hw72)
    hw70 = child.hw70
    hw71 = child.hw71
    hw72 = child.hw72

    if (hw70 is None or hw71 is None or hw72 is None) and (child.weight is not None and child.height is not None and b19 is not None and b4 is not None):
        computed_z = calculate_who_z_scores(
            age_months=b19,
            sex_code=b4,
            weight_kg=child.weight,
            height_cm=child.height
        )
        if hw70 is None:
            hw70 = computed_z["hw70"]
        if hw71 is None:
            hw71 = computed_z["hw71"]
        if hw72 is None:
            hw72 = computed_z["hw72"]

    # Assemble values dictionary for Random Forest model features
    values = {
        "b19": b19,
        "b4": b4,
        "hw70": hw70,
        "hw71": hw71,
        "hw72": hw72,
        "v106": v106,
        "v190": v190,
        "v012": v012,
    }

    # Identify any missing model features
    missing = [
        key
        for key, value in values.items()
        if value is None
    ]

    if missing:
        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "message": (
                    "Additional information is required to generate a valid Random Forest prediction."
                ),
                "missing_features": missing,
                "required_features": EXPECTED_RF_FEATURES
            }
        )

    # Build DataFrame in EXACT training order
    df = pd.DataFrame(
        [values],
        columns=EXPECTED_RF_FEATURES
    )

    for column in EXPECTED_RF_FEATURES:
        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

    if df.isnull().any().any():
        invalid_columns = (
            df.columns[
                df.isnull().any()
            ].tolist()
        )

        raise HTTPException(
            status_code=400,
            detail={
                "success": False,
                "message": (
                    "Invalid numeric values were provided for model features."
                ),
                "invalid_columns": invalid_columns
            }
        )

    # Strict feature order and dimension verification
    assert list(df.columns) == EXPECTED_RF_FEATURES, f"Feature columns mismatch: {list(df.columns)}"
    if hasattr(random_forest_model, "feature_names_in_"):
        assert list(df.columns) == list(random_forest_model.feature_names_in_), "Feature order does not match trained RF model"

    return df


def predict_risk_from_input(
    risk_input: pd.DataFrame
):
    """
    Run Random Forest and return
    risk prediction + probabilities.
    """

    predicted_risk = (
        random_forest_model.predict(
            risk_input
        )[0]
    )

    probabilities = (
        random_forest_model.predict_proba(
            risk_input
        )[0]
    )

    confidence = (
        float(
            max(probabilities)
        ) * 100
    )

    risk_probabilities = {}

    for risk_class, probability in zip(
        random_forest_model.classes_,
        probabilities
    ):

        risk_probabilities[
            str(risk_class)
        ] = round(
            float(probability) * 100,
            2
        )

    canonical_risk = get_canonical_risk_name(
        str(predicted_risk)
    )

    if canonical_risk is None:

        canonical_risk = str(
            predicted_risk
        )

    return {
        "risk": canonical_risk,
        "confidence": round(
            confidence,
            2
        ),
        "probabilities": risk_probabilities
    }
# ==========================================================
# HOME ENDPOINT
# ==========================================================

@app.get(
    "/",
    tags=["General"]
)
def home():

    return {

        "success": True,

        "message": (
            "NutriMap models are loaded "
            "and the prediction API is "
            "running successfully."
        ),

        "api_version": "1.0.0",

        "documentation": "/docs",

        "random_forest": {

            "features": (
                EXPECTED_RF_FEATURES
            ),

            "classes": [
                str(item)
                for item in random_forest_model.classes_
            ]

        },

        "xgboost": {

            "features": (
                list(feature_columns)
            ),

            "classes": [
                int(item)
                for item in model.classes_
            ]

        },

        "risk_mapping": (
            risk_mapping
        ),

        "intervention_mapping": (
            intervention_mapping
        )

    }


# ==========================================================
# HEALTH CHECK
# ==========================================================

@app.get(
    "/health",
    tags=["General"]
)
def health_check(
    db: Session = Depends(get_db)
):

    database_status = "Disconnected"

    postgis_status = "Unavailable"


    # ------------------------------------------------------
    # DATABASE
    # ------------------------------------------------------

    try:

        db.execute(
            text("SELECT 1")
        )

        database_status = "Connected"

    except Exception as error:

        print(
            "Database health error:",
            str(error)
        )


    # ------------------------------------------------------
    # POSTGIS
    # ------------------------------------------------------

    if database_status == "Connected":

        try:

            postgis_result = (
                db.execute(
                    text(
                        "SELECT PostGIS_Version()"
                    )
                ).scalar()
            )

            if postgis_result:

                postgis_status = "Enabled"

        except Exception:

            postgis_status = "Not Installed"


    return {

        "success": True,

        "status": "healthy",

        "database": database_status,

        "postgis": postgis_status,

        "number_of_features": (
            len(feature_columns)
        ),

        "number_of_intervention_classes": (
            len(model.classes_)
        ),

        "number_of_risk_classes": (
            len(
                random_forest_model.classes_
            )
        )

    }


# ==========================================================
# MODEL INFORMATION
# ==========================================================

@app.get(
    "/model-info",
    tags=["Model"]
)
def get_model_information():

    intervention_classes = {}

    for class_number in model.classes_:

        class_key = int(
            class_number
        )

        intervention_classes[
            str(class_key)
        ] = intervention_mapping.get(
            class_key,
            "Unknown Intervention"
        )


    risk_classes = [
        str(item)
        for item in random_forest_model.classes_
    ]


    return {

        "success": True,

        "model_name": (
            model_info.get(
                "model_name",
                "XGBoost Intervention "
                "Recommendation Model"
            )
        ),

        "algorithm": (
            model_info.get(
                "algorithm",
                "XGBClassifier"
            )
        ),

        "version": (
            model_info.get(
                "version",
                "1.0"
            )
        ),

        "number_of_features": (
            len(feature_columns)
        ),

        "feature_columns": (
            list(feature_columns)
        ),

        "number_of_intervention_classes": (
            len(model.classes_)
        ),

        "intervention_classes": (
            intervention_classes
        ),

        "random_forest_features": (
            EXPECTED_RF_FEATURES
        ),

        "random_forest_classes": (
            risk_classes
        ),

        "valid_risk_categories": (
            list(risk_mapping.keys())
        )

    }
# ==========================================================
# PREDICTION HISTORY
# ==========================================================

@app.get(
    "/predictions",
    tags=["Prediction History"]
)
def prediction_history(
    db: Session = Depends(get_db)
):

    try:

        data = get_predictions(
            db
        )

        records = []

        for item in data:

            records.append({

                "id": item.id,

                "case_id": item.case_id,

                "age_months": (
                    item.age_months
                ),

                "gender": (
                    item.gender
                ),

                "risk_category": (
                    item.risk_category
                ),

                "predicted_class": (
                    item.predicted_class
                ),

                "intervention": (
                    item.intervention
                ),

                "confidence": (
                    item.confidence
                ),

                "district": (
                    item.district
                ),

                "ward": (
                    item.ward
                ),

                "latitude": (
                    item.latitude
                ),

                "longitude": (
                    item.longitude
                ),

                "created_at": (
                    item.created_at.isoformat()
                    if item.created_at
                    else None
                )

            })


        return {

            "success": True,

            "count": len(records),

            "records": records

        }


    except Exception as error:

        print(
            "Prediction history error:",
            str(error)
        )

        raise HTTPException(

            status_code=500,

            detail={

                "success": False,

                "message": (
                    "Unable to retrieve "
                    "prediction history"
                ),

                "error": str(error)

            }

        )
    # ==========================================================
# RANDOM FOREST RISK PREDICTION
# ==========================================================

@app.post(
    "/predict-risk",
    tags=["Risk Prediction"]
)
def predict_malnutrition_risk(
    child: RiskPredictionData
):

    try:

        # --------------------------------------------------
        # 1. BUILD MODEL INPUT (EXACT TRAINING ORDER)
        # --------------------------------------------------

        risk_input = build_rf_input(
            child
        )


        # --------------------------------------------------
        # 2. RUN RANDOM FOREST PREDICTION
        # --------------------------------------------------

        result = predict_risk_from_input(
            risk_input
        )


        # --------------------------------------------------
        # 3. DEBUG LOGGING (REQUIREMENT #14)
        # --------------------------------------------------

        print("\n" + "=" * 60)
        print("   NUTRIMAP PREDICT-RISK DEBUG LOG")
        print("=" * 60)
        print("Received child data:", child.model_dump(exclude_none=True))
        print("Mapped model features:", risk_input.iloc[0].to_dict())
        print("Feature order:", list(risk_input.columns))
        print("Model input:\n", risk_input)
        print("Predicted class:", result["risk"])
        print("Prediction probabilities:", result["probabilities"])
        print("=" * 60 + "\n")


        # --------------------------------------------------
        # 4. RESPONSE
        # --------------------------------------------------

        return {

            "success": True,

            "model": (
                "Random Forest "
                "Malnutrition Risk "
                "Prediction Model"
            ),

            "predicted_risk": (
                result["risk"]
            ),

            "confidence_percentage": (
                result["confidence"]
            ),

            "model_confidence": (
                result["confidence"]
            ),

            "risk_probabilities": (
                result["probabilities"]
            ),

            "features_used": {

                column: float(
                    risk_input.iloc[0][column]
                )

                for column in EXPECTED_RF_FEATURES

            }

        }



    except HTTPException:

        raise


    except Exception as error:

        print(
            "Risk prediction error:",
            str(error)
        )

        raise HTTPException(

            status_code=500,

            detail={

                "success": False,

                "message": (
                    "Malnutrition risk "
                    "prediction failed."
                ),

                "error": str(error)

            }

        )
    # ==========================================================
# COMPLETE PREDICTION PIPELINE
#
# FRONTEND
#    ↓
# RANDOM FOREST
#    ↓
# MALNUTRITION RISK
#    ↓
# XGBOOST
#    ↓
# INTERVENTION
#    ↓
# NUTRITION RECOMMENDATION
#    ↓
# ASHA ACTION PLAN
#    ↓
# FOLLOW-UP PLAN
#    ↓
# DATABASE
# ==========================================================

@app.post(
    "/predict",
    tags=["Prediction"]
)
def predict_intervention(
    child: PersonPredictionData,
    db: Session = Depends(get_db)
):

    try:

        # ==================================================
        # 1. BUILD RANDOM FOREST INPUT
        # ==================================================

        risk_input = build_rf_input(
            child
        )


        # ==================================================
        # 2. RANDOM FOREST RISK PREDICTION
        # ==================================================

        risk_result = predict_risk_from_input(
            risk_input
        )

        original_risk = risk_result[
            "risk"
        ]

        risk_confidence = risk_result[
            "confidence"
        ]

        risk_probabilities = risk_result[
            "probabilities"
        ]


        # ==================================================
        # 3. CONVERT RISK TO NUMERIC VALUE
        # ==================================================

        risk_numeric_value = (
            get_risk_mapping_value(
                original_risk
            )
        )


        if risk_numeric_value is None:

            raise HTTPException(

                status_code=500,

                detail={

                    "success": False,

                    "message": (
                        "Risk mapping does not "
                        "contain the predicted "
                        "risk category."
                    ),

                    "predicted_risk": (
                        original_risk
                    ),

                    "available_risks": [
                        str(key)
                        for key in risk_mapping.keys()
                    ]

                }

            )


        # ==================================================
        # 4. BUILD XGBOOST INPUT
        # ==================================================

        model_input_values = {

            "b19": float(risk_input.iloc[0]["b19"]),

            "b4": int(risk_input.iloc[0]["b4"]),

            "hw70": float(risk_input.iloc[0]["hw70"]),

            "hw71": float(risk_input.iloc[0]["hw71"]),

            "hw72": float(risk_input.iloc[0]["hw72"]),

            "v106": int(risk_input.iloc[0]["v106"]),

            "v190": int(risk_input.iloc[0]["v190"]),

            "v012": float(risk_input.iloc[0]["v012"]),

            "malnutrition_risk": (
                risk_numeric_value
            )

        }



        # ==================================================
        # 5. CHECK XGBOOST FEATURES
        # ==================================================

        loaded_features = list(
            feature_columns
        )


        missing_model_features = [

            feature

            for feature in loaded_features

            if feature not in model_input_values

        ]


        if missing_model_features:

            raise HTTPException(

                status_code=500,

                detail={

                    "success": False,

                    "message": (
                        "XGBoost model feature "
                        "configuration is incorrect."
                    ),

                    "missing_features": (
                        missing_model_features
                    ),

                    "loaded_features": (
                        loaded_features
                    ),

                    "available_features": (
                        list(
                            model_input_values.keys()
                        )
                    )

                }

            )


        # ==================================================
        # 6. CREATE XGBOOST DATAFRAME
        # ==================================================

        input_data = pd.DataFrame(
            [model_input_values]
        )


        # ==================================================
        # 7. EXACT TRAINING ORDER
        # ==================================================

        input_data = input_data[
            loaded_features
        ]


        # ==================================================
        # 8. NUMERIC CONVERSION
        # ==================================================

        for column in loaded_features:

            input_data[column] = pd.to_numeric(
                input_data[column],
                errors="coerce"
            )


        # ==================================================
        # 9. VALIDATE XGBOOST INPUT
        # ==================================================

        if input_data.isnull().any().any():

            invalid_columns = (
                input_data.columns[
                    input_data.isnull().any()
                ].tolist()
            )

            raise HTTPException(

                status_code=400,

                detail={

                    "success": False,

                    "message": (
                        "Invalid numeric values "
                        "were provided for "
                        "XGBoost."
                    ),

                    "invalid_columns": (
                        invalid_columns
                    )

                }

            )


        # ==================================================
        # 10. XGBOOST PREDICTION
        # ==================================================

        prediction = model.predict(
            input_data
        )[0]


        # ==================================================
        # 11. XGBOOST PROBABILITIES
        # ==================================================

        probabilities = model.predict_proba(
            input_data
        )[0]


        # ==================================================
        # 12. XGBOOST CONFIDENCE
        # ==================================================

        intervention_confidence = (
            float(
                max(probabilities)
            ) * 100
        )


        # ==================================================
        # 13. PREDICTED CLASS
        # ==================================================

        predicted_class = int(
            prediction
        )


        # ==================================================
        # 14. RECOMMENDED INTERVENTION
        # ==================================================

        recommended_intervention = (
            intervention_mapping.get(
                predicted_class,
                "Unknown Intervention"
            )
        )


        # --------------------------------------------------
        # DEBUG LOGGING (REQUIREMENT #14)
        # --------------------------------------------------

        print("\n" + "=" * 60)
        print("   NUTRIMAP PREDICT PIPELINE DEBUG LOG")
        print("=" * 60)
        print("Received child data:", child.model_dump(exclude_none=True))
        print("Mapped model features:", risk_input.iloc[0].to_dict())
        print("Feature order:", list(risk_input.columns))
        print("RF Model input:\n", risk_input)
        print("Predicted class (RF):", original_risk)
        print("Prediction probabilities (RF):", risk_probabilities)
        print("Risk mapping value:", risk_numeric_value)
        print("XGBoost Predicted intervention:", recommended_intervention)
        print("=" * 60 + "\n")



        # ==================================================
        # 15. INTERVENTION PROBABILITIES
        # ==================================================

        intervention_probabilities = {}

        for class_number, probability in zip(
            model.classes_,
            probabilities
        ):

            class_key = int(
                class_number
            )

            intervention_name = (
                intervention_mapping.get(
                    class_key,
                    f"Class {class_key}"
                )
            )

            intervention_probabilities[
                intervention_name
            ] = round(
                float(probability) * 100,
                2
            )


        # ==================================================
        # 16. GENERATE CASE ID
        # ==================================================

        generated_case_id = str(
            uuid.uuid4()
        )


        # ==================================================
        # 17. FOOD RECOMMENDATION
        # ==================================================

        recommended_foods = (
            get_food_recommendation(
                child.state,
                original_risk,
                child.gender,
                child.age
            )
        )


        # ==================================================
        # 18. ASHA ACTION PLAN
        # ==================================================

        asha_plan = (
            get_asha_action_plan(
                original_risk
            )
        )


        # ==================================================
        # 19. FOLLOW-UP PLAN
        # ==================================================

        follow_up_plan = (
            get_follow_up_plan(
                original_risk
            )
        )


        # ==================================================
        # 20. RISK EXPLANATION
        # ==================================================

        risk_explanation = (
            get_risk_explanation(
                original_risk
            )
        )


        # ==================================================
        # 21. SAVE DATABASE RECORD
        # ==================================================

        saved_prediction = create_prediction(
            db,
            {
                "case_id": generated_case_id,
                "age_months": child.b19,
                "gender": child.gender if child.gender is not None else child.b4,
                "height_z": child.hw70,
                "weight_height_z": child.hw71,
                "weight_age_z": child.hw72,
                "mother_education": child.v106,
                "wealth_index": child.v190,
                "mother_age": child.v012,
                "risk_category": original_risk,
                "predicted_class": predicted_class,
                "intervention": recommended_intervention,
                "confidence": round(intervention_confidence, 2),
                "district": child.district,
                "ward": child.ward,
                "latitude": None,
                "longitude": None
            }
        )

        # Trigger automatic risk notification
        process_risk_prediction_event(db, saved_prediction)


        # ==================================================
        # 22. FINAL RESPONSE
        # ==================================================

        return {

            "success": True,

            "database_saved": True,

            "database_id": (
                saved_prediction.id
            ),

            "case_id": (
                generated_case_id
            ),


            # ----------------------------------------------
            # PERSON
            # ----------------------------------------------

            "person": {

                "child_name": (
                    child.child_name
                ),

                "person_type": (
                    child.person_type
                ),

                "age": (
                    child.age
                ),

                "gender": (
                    child.gender
                )

            },


            # ----------------------------------------------
            # LOCATION
            # ----------------------------------------------

            "location": {

                "state": (
                    child.state
                ),

                "district": (
                    child.district
                ),

                "ward": (
                    child.ward
                )

            },


            # ----------------------------------------------
            # RISK PREDICTION
            # ----------------------------------------------

            "risk_prediction": {

                "risk_category": (
                    original_risk
                ),

                "confidence_percentage": (
                    risk_confidence
                ),

                "risk_probabilities": (
                    risk_probabilities
                )

            },


            # ----------------------------------------------
            # RISK EXPLANATION
            # ----------------------------------------------

            "risk_explanation": (
                risk_explanation
            ),


            # ----------------------------------------------
            # INTERVENTION
            # ----------------------------------------------

            "intervention": {

                "predicted_class": (
                    predicted_class
                ),

                "recommended_intervention": (
                    recommended_intervention
                ),

                "confidence_percentage": round(
                    intervention_confidence,
                    2
                ),

                "intervention_probabilities": (
                    intervention_probabilities
                )

            },


            # ----------------------------------------------
            # NUTRITION
            # ----------------------------------------------

            "nutrition_recommendation": (
                recommended_foods
            ),


            # ----------------------------------------------
            # ASHA
            # ----------------------------------------------

            "asha_worker_action": (
                asha_plan
            ),


            # ----------------------------------------------
            # FOLLOW-UP
            # ----------------------------------------------

            "follow_up_plan": (
                follow_up_plan
            )

        }


    except HTTPException:

        raise


    except Exception as error:

        db.rollback()

        print(
            "\n================================================"
        )

        print(
            "NUTRIMAP PREDICTION ERROR"
        )

        print(
            "================================================"
        )

        print(
            str(error)
        )

        print(
            "================================================"
        )

        raise HTTPException(

            status_code=500,

            detail={

                "success": False,

                "message": (
                    "Prediction failed."
                ),

                "error": str(error)

            }

        )
    # ==========================================================
# API MODEL VALIDATION
# ==========================================================

@app.get(
    "/model-validation",
    tags=["Model"]
)
def model_validation():

    # ------------------------------------------------------
    # RANDOM FOREST FEATURES
    # ------------------------------------------------------

    rf_features_actual = list(
        getattr(
            random_forest_model,
            "feature_names_in_",
            EXPECTED_RF_FEATURES
        )
    )


    # ------------------------------------------------------
    # XGBOOST FEATURES
    # ------------------------------------------------------

    xgb_features_actual = list(
        getattr(
            model,
            "feature_names_in_",
            feature_columns
        )
    )


    # ------------------------------------------------------
    # FEATURE CHECK
    # ------------------------------------------------------

    rf_features_match = (
        rf_features_actual
        == EXPECTED_RF_FEATURES
    )

    xgb_features_match = (
        xgb_features_actual
        == list(feature_columns)
    )


    # ------------------------------------------------------
    # RESPONSE
    # ------------------------------------------------------

    return {

        "success": True,

        "random_forest": {

            "features": (
                rf_features_actual
            ),

            "expected_features": (
                EXPECTED_RF_FEATURES
            ),

            "features_match": (
                rf_features_match
            ),

            "classes": [
                str(item)
                for item in random_forest_model.classes_
            ]

        },

        "xgboost": {

            "features": (
                xgb_features_actual
            ),

            "expected_features": (
                list(feature_columns)
            ),

            "features_match": (
                xgb_features_match
            ),

            "classes": [
                int(item)
                for item in model.classes_
            ]

        },

        "risk_mapping": (
            risk_mapping
        ),

        "intervention_mapping": (
            intervention_mapping
        )

    }


# ==========================================================
# NUTRITION PLANNER SCHEMAS
# ==========================================================

class NutritionPlanGenerateRequest(BaseModel):
    case_id: str | None = None
    child_id: str | None = None
    preferences: dict | None = None


class NutritionPlanCreateRequest(BaseModel):
    case_id: str
    child_name: str | None = None
    created_by: str | None = None
    risk_category: str
    risk_probability: float
    age_months: float | None = None
    gender: str | None = None
    weight: float | None = None
    height: float | None = None
    muac: float | None = None
    dietary_preference: str | None = None
    nutritional_focus: Any = None
    daily_meals: Any = None
    recommendations: Any = None
    intervention: Any = None
    follow_up_date: str | None = None


# ==========================================================
# NUTRITION PLANNER ENDPOINTS
# ==========================================================

@app.post("/nutrition-plans/generate", tags=["Nutrition Planner"])
def generate_nutrition_plan(
    req: NutritionPlanGenerateRequest,
    db: Session = Depends(get_db)
):
    target_id = req.case_id or req.child_id
    if not target_id:
        raise HTTPException(
            status_code=400,
            detail={"success": False, "message": "case_id or child_id is required."}
        )

    prediction_rec = get_prediction_by_case_id(db, str(target_id))
    if not prediction_rec:
        all_preds = get_predictions(db)
        for p in all_preds:
            if str(p.id) == str(target_id) or p.case_id == str(target_id):
                prediction_rec = p
                break

    if not prediction_rec:
        raise HTTPException(
            status_code=404,
            detail={
                "success": False,
                "message": "No risk prediction record found for this child. Please run Risk Prediction first."
            }
        )

    child_info = {
        "child_name": prediction_rec.person_name or "Child",
        "age_months": prediction_rec.age_months or 24.0,
        "gender": prediction_rec.gender or "Male",
        "weight": prediction_rec.weight_kg,
        "height": prediction_rec.height_cm,
        "muac": None,
        "person_type": prediction_rec.person_type
    }

    risk_info = {
        "predicted_risk": prediction_rec.risk_category,
        "confidence": prediction_rec.confidence,
        "model_confidence": prediction_rec.confidence,
        "probabilities": {}
    }

    plan_output = generate_nutrition_plan_for_child(child_info, risk_info, req.preferences)

    return {
        "success": True,
        "case_id": prediction_rec.case_id,
        "child": {
            "name": prediction_rec.person_name,
            "age_months": prediction_rec.age_months,
            "gender": prediction_rec.gender,
            "weight": prediction_rec.weight_kg,
            "height": prediction_rec.height_cm
        },
        "risk": {
            "category": prediction_rec.risk_category,
            "probability": round(prediction_rec.confidence / 100.0, 4) if prediction_rec.confidence > 1.0 else prediction_rec.confidence,
            "confidence": prediction_rec.confidence,
            "model": "Random Forest Malnutrition Classifier"
        },
        "nutrition_plan": plan_output
    }


@app.post("/nutrition-plans", tags=["Nutrition Planner"])
def save_nutrition_plan(
    req: NutritionPlanCreateRequest,
    db: Session = Depends(get_db)
):
    try:
        data_dict = {
            "case_id": req.case_id,
            "child_name": req.child_name,
            "created_by": req.created_by or "Healthcare Worker",
            "risk_category": req.risk_category,
            "risk_probability": req.risk_probability,
            "age_months": req.age_months,
            "gender": req.gender,
            "weight": req.weight,
            "height": req.height,
            "muac": req.muac,
            "dietary_preference": req.dietary_preference,
            "nutritional_focus": json.dumps(req.nutritional_focus) if isinstance(req.nutritional_focus, (list, dict)) else str(req.nutritional_focus or ""),
            "daily_meals": json.dumps(req.daily_meals) if isinstance(req.daily_meals, (list, dict)) else str(req.daily_meals or ""),
            "recommendations": json.dumps(req.recommendations) if isinstance(req.recommendations, (list, dict)) else str(req.recommendations or ""),
            "intervention": json.dumps(req.intervention) if isinstance(req.intervention, (list, dict)) else str(req.intervention or ""),
            "follow_up_date": req.follow_up_date
        }
        saved_rec = create_nutrition_plan(db, data_dict)
        process_nutrition_plan_event(db, case_id=req.case_id, child_name=req.child_name)
        return {
            "success": True,
            "message": "Nutrition plan saved successfully.",
            "plan_id": saved_rec.id,
            "case_id": saved_rec.case_id
        }
    except Exception as exc:
        print("Save nutrition plan error:", str(exc))
        raise HTTPException(
            status_code=500,
            detail={"success": False, "message": "Failed to save nutrition plan", "error": str(exc)}
        )


def safe_json_parse(val):
    if not val:
        return val
    if isinstance(val, str) and val.startswith(("[", "{")):
        try:
            return json.loads(val)
        except Exception:
            return val
    return val


@app.get("/nutrition-plans", tags=["Nutrition Planner"])
def list_all_nutrition_plans(db: Session = Depends(get_db)):
    records = get_nutrition_plans(db)
    result = []
    for r in records:
        result.append({
            "id": r.id,
            "case_id": r.case_id,
            "child_name": r.child_name,
            "created_by": r.created_by,
            "risk_category": r.risk_category,
            "risk_probability": r.risk_probability,
            "age_months": r.age_months,
            "gender": r.gender,
            "weight": r.weight,
            "height": r.height,
            "muac": r.muac,
            "dietary_preference": r.dietary_preference,
            "nutritional_focus": safe_json_parse(r.nutritional_focus),
            "daily_meals": safe_json_parse(r.daily_meals),
            "recommendations": safe_json_parse(r.recommendations),
            "intervention": safe_json_parse(r.intervention),
            "follow_up_date": r.follow_up_date,
            "created_at": r.created_at.isoformat() if r.created_at else None
        })
    return {"success": True, "count": len(result), "plans": result}


@app.get("/nutrition-plans/{case_id}", tags=["Nutrition Planner"])
def get_child_nutrition_plan(case_id: str, db: Session = Depends(get_db)):
    r = get_nutrition_plan_by_case_id(db, case_id)
    if not r:
        raise HTTPException(
            status_code=404,
            detail={"success": False, "message": "No nutrition plan found for this child case ID."}
        )

    return {
        "success": True,
        "plan": {
            "id": r.id,
            "case_id": r.case_id,
            "child_name": r.child_name,
            "created_by": r.created_by,
            "risk_category": r.risk_category,
            "risk_probability": r.risk_probability,
            "age_months": r.age_months,
            "gender": r.gender,
            "weight": r.weight,
            "height": r.height,
            "muac": r.muac,
            "dietary_preference": r.dietary_preference,
            "nutritional_focus": safe_json_parse(r.nutritional_focus),
            "daily_meals": safe_json_parse(r.daily_meals),
            "recommendations": safe_json_parse(r.recommendations),
            "intervention": safe_json_parse(r.intervention),
            "follow_up_date": r.follow_up_date,
            "created_at": r.created_at.isoformat() if r.created_at else None
        }
    }



    return {"success": True, "message": "Nutrition plan deleted successfully."}


# ==========================================================
# GROWTH MONITORING ENDPOINTS & SCHEMAS
# ==========================================================

from services.growth_service import calculate_age_at_measurement, evaluate_longitudinal_growth
from nutrition.growth_pdf_generator import generate_growth_report_pdf
from database.crud import (
    create_growth_measurement,
    get_growth_measurements_by_case_id,
    get_latest_growth_measurement,
    delete_growth_measurement,
    create_growth_followup,
    get_growth_followups_by_case_id
)

class RecordGrowthMeasurementSchema(BaseModel):
    weight_kg: float = Field(..., gt=0, le=50, description="Weight in kg")
    height_cm: float = Field(..., gt=0, le=150, description="Height/Length in cm")
    measurement_date: str | None = Field(default=None, description="YYYY-MM-DD")
    muac_cm: float | None = Field(default=None, gt=0, le=40, description="MUAC in cm")
    head_circumference_cm: float | None = Field(default=None, gt=0, le=70, description="Head circumference in cm")
    notes: str | None = None
    recorded_by: str | None = "Healthcare Worker"

RecordGrowthMeasurementSchema.model_rebuild()

class ScheduleFollowUpSchema(BaseModel):
    follow_up_date: str = Field(..., description="YYYY-MM-DD")
    reason: str | None = "Growth Monitoring Follow-up"
    priority: str | None = "Routine"
    notes: str | None = None
    scheduled_by: str | None = "Healthcare Worker"

ScheduleFollowUpSchema.model_rebuild()



@app.post("/growth/{case_id}", tags=["Growth Monitoring"])
def record_growth_measurement(
    case_id: str,
    payload: RecordGrowthMeasurementSchema,
    db: Session = Depends(get_db)
):
    """Record a new growth measurement for a child."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Child case record not found."})

    m_date = payload.measurement_date or datetime.now(timezone.utc).strftime("%Y-%m-%d")
    b_date = child.created_at.strftime("%Y-%m-%d") if child.created_at else m_date
    age_m = calculate_age_at_measurement(child.age_months or 24.0, b_date, m_date)

    sex_code = 1 if (child.gender and child.gender.lower() in ["male", "m", "boy"]) else 2
    z_scores = calculate_who_z_scores(age_m, sex_code, payload.weight_kg, payload.height_cm)

    bmi_val = round(payload.weight_kg / ((payload.height_cm / 100.0) ** 2), 2) if payload.height_cm > 0 else None

    # Calculate status from previous measurements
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


@app.get("/growth/{case_id}/history", tags=["Growth Monitoring"])
def get_growth_history(case_id: str, db: Session = Depends(get_db)):
    """Fetch complete longitudinal growth measurement history for a child."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Child case record not found."})

    records = get_growth_measurements_by_case_id(db, case_id)

    ms_list = []
    for r in records:
        ms_list.append({
            "id": r.id,
            "case_id": r.case_id,
            "measurement_date": r.measurement_date,
            "age_months": r.age_months,
            "weight_kg": r.weight_kg,
            "height_cm": r.height_cm,
            "muac_cm": r.muac_cm,
            "head_circumference_cm": r.head_circumference_cm,
            "bmi": r.bmi,
            "haz": r.haz,
            "whz": r.whz,
            "waz": r.waz,
            "growth_status": r.growth_status,
            "notes": r.notes,
            "recorded_by": r.recorded_by
        })

    eval_result = evaluate_longitudinal_growth(ms_list)

    return {
        "success": True,
        "child": {
            "case_id": child.case_id,
            "person_name": child.person_name or "Registered Child",
            "gender": child.gender,
            "age_months": child.age_months,
            "risk_category": child.risk_category,
            "intervention": child.intervention,
            "confidence": child.confidence
        },
        "total_records": len(ms_list),
        "measurements": ms_list,
        "summary_trend": eval_result
    }


@app.get("/growth/{case_id}/summary", tags=["Growth Monitoring"])
def get_growth_summary(case_id: str, db: Session = Depends(get_db)):
    """Fetch child profile, latest measurement metrics, Z-scores, and alerts."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Child case record not found."})

    records = get_growth_measurements_by_case_id(db, case_id)
    ms_list = [{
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
        "growth_status": r.growth_status
    } for r in records]

    latest = ms_list[-1] if ms_list else {
        "weight_kg": child.weight_kg,
        "height_cm": child.height_cm,
        "muac_cm": None,
        "measurement_date": child.created_at.strftime("%Y-%m-%d") if child.created_at else None,
        "haz": child.height_z,
        "whz": child.weight_height_z,
        "waz": child.weight_age_z,
        "growth_status": "Baseline Established"
    }

    eval_result = evaluate_longitudinal_growth(ms_list)

    return {
        "success": True,
        "child": {
            "id": child.id,
            "case_id": child.case_id,
            "person_name": child.person_name or "Registered Child",
            "gender": child.gender,
            "age_months": child.age_months,
            "baseline_weight": child.weight_kg,
            "baseline_height": child.height_cm,
            "risk_category": child.risk_category,
            "intervention": child.intervention,
            "confidence": child.confidence,
            "district": child.district
        },
        "latest_measurement": latest,
        "longitudinal_summary": eval_result
    }


@app.delete("/growth/measurement/{measurement_id}", tags=["Growth Monitoring"])
def remove_growth_measurement(measurement_id: int, db: Session = Depends(get_db)):
    """Delete a growth measurement record."""
    deleted = delete_growth_measurement(db, measurement_id)
    if not deleted:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Measurement record not found."})
    return {"success": True, "message": "Growth measurement deleted successfully."}


@app.post("/growth/{case_id}/followup", tags=["Growth Monitoring"])
def schedule_followup(case_id: str, payload: ScheduleFollowUpSchema, db: Session = Depends(get_db)):
    """Schedule a follow-up monitoring visit for a child."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Child case record not found."})

    data = {
        "case_id": case_id,
        "follow_up_date": payload.follow_up_date,
        "reason": payload.reason,
        "priority": payload.priority,
        "notes": payload.notes,
        "status": "Scheduled",
        "scheduled_by": payload.scheduled_by
    }

    record = create_growth_followup(db, data)

    return {
        "success": True,
        "message": "Follow-up monitoring visit scheduled successfully.",
        "followup": {
            "id": record.id,
            "case_id": record.case_id,
            "follow_up_date": record.follow_up_date,
            "reason": record.reason,
            "priority": record.priority,
            "status": record.status
        }
    }


@app.get("/growth/{case_id}/followups", tags=["Growth Monitoring"])
def get_followups(case_id: str, db: Session = Depends(get_db)):
    """Fetch scheduled follow-ups for a child."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Child case record not found."})

    records = get_growth_followups_by_case_id(db, case_id)
    return {
        "success": True,
        "case_id": case_id,
        "followups": [{
            "id": r.id,
            "follow_up_date": r.follow_up_date,
            "reason": r.reason,
            "priority": r.priority,
            "notes": r.notes,
            "status": r.status,
            "created_at": r.created_at.isoformat() if r.created_at else None
        } for r in records]
    }


@app.get("/growth/{case_id}/pdf", tags=["Growth Monitoring"])
def download_growth_report_pdf(case_id: str, db: Session = Depends(get_db)):
    """Generate and download a printable PDF Child Growth Monitoring Report."""
    child = get_prediction_by_case_id(db, case_id)
    if not child:
        raise HTTPException(status_code=404, detail={"success": False, "message": "Child case record not found."})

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

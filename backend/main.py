import os
import uuid

import joblib
import pandas as pd

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import text
from sqlalchemy.orm import Session
from starlette.middleware.base import BaseHTTPMiddleware

from auth import router as auth_router

from database.connection import engine, get_db
from database.crud import (
    create_prediction,
    get_predictions,
)
from database.models import Base


# ==========================================================
# PROJECT PATHS
# ==========================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

STATIC_DIR = os.path.join(
    BASE_DIR,
    "static"
)

MODEL_DIR = os.path.join(
    BASE_DIR,
    "saved_models"
)


# ==========================================================
# FASTAPI APPLICATION
# ==========================================================

app = FastAPI(
    title="Malnutrition Intervention Prediction API",
    description=(
        "API for predicting malnutrition risk and "
        "recommended nutrition interventions."
    ),
    version="1.0.0"
)


# ==========================================================
# GOOGLE AUTHENTICATION ROUTER
# ==========================================================

app.include_router(
    auth_router,
    prefix="/auth",
    tags=["Authentication"]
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
# CORS CONFIGURATION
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


# ==========================================================
# CREATE DATABASE TABLES
# ==========================================================

Base.metadata.create_all(
    bind=engine
)


# ==========================================================
# STATIC FILES
# ==========================================================

if os.path.exists(
    STATIC_DIR
):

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
# SAVED MODEL PATHS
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

    if not os.path.exists(
        file_path
    ):

        raise FileNotFoundError(

            "Required saved model file was not found:\n"

            f"{file_path}"

        )


# ==========================================================
# LOAD TRAINED MODELS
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


if os.path.exists(
    MODEL_INFO_PATH
):

    model_info = joblib.load(
        MODEL_INFO_PATH
    )


# ==========================================================
# STARTUP INFORMATION
# ==========================================================

print(
    "\n" + "=" * 70
)

print(
    "MALNUTRITION INTERVENTION PREDICTION API"
)

print(
    "=" * 70
)

print(
    "\nXGBoost intervention model loaded successfully."
)

print(
    "Random Forest risk model loaded successfully."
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
    f"\nNumber of input features: "
    f"{len(feature_columns)}"
)

print(
    f"Number of intervention classes: "
    f"{len(model.classes_)}"
)

print(
    "\nAPI is ready."
)

print(
    "=" * 70
)


# ==========================================================
# INPUT DATA MODEL
# ==========================================================

class ChildData(
    BaseModel
):

    b19: float = Field(
        ...,
        ge=0,
        le=120,
        description="Child age in months"
    )

    b4: int = Field(
        ...,
        ge=0,
        le=10,
        description="Child sex code"
    )

    hw70: float = Field(
        ...,
        ge=-10,
        le=10,
        description="Height-for-age Z-score"
    )

    hw71: float = Field(
        ...,
        ge=-10,
        le=10,
        description="Weight-for-height Z-score"
    )

    hw72: float = Field(
        ...,
        ge=-10,
        le=10,
        description="Weight-for-age Z-score"
    )

    v106: int = Field(
        ...,
        ge=0,
        le=10,
        description="Mother education code"
    )

    v190: int = Field(
        ...,
        ge=0,
        le=10,
        description="Household wealth index code"
    )

    v012: float = Field(
        ...,
        ge=10,
        le=100,
        description="Mother age in years"
    )

    malnutrition_risk: str = Field(
        ...,
        description=(
            "Malnutrition risk category"
        ),
        examples=[
            "High Risk"
        ]
    )

    @field_validator(
        "malnutrition_risk"
    )

    @classmethod
    def validate_risk_category(
        cls,
        value: str
    ):

        cleaned_value = (
            value.strip()
        )

        normalized_value = (
            cleaned_value.lower()
        )

        valid_risk_lookup = {

            str(
                risk
            ).strip().lower(): risk

            for risk in (
                risk_mapping.keys()
            )

        }

        if normalized_value not in (
            valid_risk_lookup
        ):

            raise ValueError(

                "Invalid malnutrition risk category. "

                f"Valid categories are: "

                f"{list(risk_mapping.keys())}"

            )

        return valid_risk_lookup[
            normalized_value
        ]


# ==========================================================
# RANDOM FOREST INPUT MODEL
# ==========================================================

class RiskPredictionData(
    BaseModel
):

    b19: float = Field(
        ...,
        ge=0,
        le=120
    )

    b4: int = Field(
        ...,
        ge=0,
        le=10
    )

    hw70: float = Field(
        ...,
        ge=-10,
        le=10
    )

    hw71: float = Field(
        ...,
        ge=-10,
        le=10
    )

    hw72: float = Field(
        ...,
        ge=-10,
        le=10
    )

    v106: int = Field(
        ...,
        ge=0,
        le=10
    )

    v190: int = Field(
        ...,
        ge=0,
        le=10
    )

    v012: float = Field(
        ...,
        ge=10,
        le=100
    )


# ==========================================================
# HOME ENDPOINT
# ==========================================================

@app.get(
    "/",
    tags=[
        "General"
    ]
)

def home():

    return {

        "success": True,

        "message": (
            "Malnutrition Intervention "
            "Prediction API is running successfully."
        ),

        "api_version": (
            "1.0.0"
        ),

        "documentation": (
            "/docs"
        )

    }


# ==========================================================
# HEALTH CHECK
# ==========================================================

@app.get(
    "/health",
    tags=[
        "General"
    ]
)

def health_check(

    db: Session = Depends(
        get_db
    )

):

    database_status = (
        "Disconnected"
    )

    postgis_status = (
        "Unavailable"
    )


    try:

        db.execute(

            text(
                "SELECT 1"
            )

        )

        database_status = (
            "Connected"
        )


    except Exception as error:

        print(

            "Database health error:",

            str(error)

        )


    if database_status == (
        "Connected"
    ):

        try:

            postgis_result = (

                db.execute(

                    text(
                        "SELECT "
                        "PostGIS_Version()"
                    )

                )

                .scalar()

            )


            if postgis_result:

                postgis_status = (
                    "Enabled"
                )


        except Exception:

            postgis_status = (
                "Not Installed"
            )


    return {

        "success": True,

        "status": "healthy",

        "database": (
            database_status
        ),

        "postgis": (
            postgis_status
        ),

        "number_of_features": (
            len(
                feature_columns
            )
        ),

        "number_of_classes": (
            len(
                model.classes_
            )
        )

    }


# ==========================================================
# MODEL INFORMATION
# ==========================================================

@app.get(
    "/model-info",
    tags=[
        "Model"
    ]
)

def get_model_information():

    intervention_classes = {}


    for class_number in (

        model.classes_

    ):

        class_key = int(
            class_number
        )

        intervention_classes[

            str(
                class_key
            )

        ] = (

            intervention_mapping.get(

                class_key,

                "Unknown Intervention"

            )

        )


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

            len(
                feature_columns
            )

        ),

        "feature_columns": (

            list(
                feature_columns
            )

        ),

        "number_of_classes": (

            len(
                model.classes_
            )

        ),

        "intervention_classes": (

            intervention_classes

        ),

        "valid_risk_categories": (

            list(
                risk_mapping.keys()
            )

        )

    }


# ==========================================================
# PREDICTION HISTORY
# ==========================================================

@app.get(
    "/predictions",
    tags=[
        "Prediction History"
    ]
)

def prediction_history(

    db: Session = Depends(
        get_db
    )

):

    try:

        data = get_predictions(
            db
        )


        records = []


        for item in data:

            records.append(

                {

                    "id": (
                        item.id
                    ),

                    "case_id": (
                        item.case_id
                    ),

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

                    "village": (
                        item.village
                    ),

                    "latitude": (
                        item.latitude
                    ),

                    "longitude": (
                        item.longitude
                    ),

                    "created_at": (

                        item.created_at.isoformat()

                        if (
                            item.created_at
                        )

                        else None

                    )

                }

            )


        return {

            "success": True,

            "count": (
                len(
                    records
                )
            ),

            "records": (
                records
            )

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

                )

            }

        )


# ==========================================================
# RANDOM FOREST RISK PREDICTION
# ==========================================================

@app.post(
    "/predict-risk",
    tags=[
        "Risk Prediction"
    ]
)

def predict_malnutrition_risk(

    child: RiskPredictionData

):

    try:

        risk_feature_columns = [

            "b19",

            "b4",

            "hw70",

            "hw71",

            "hw72",

            "v106",

            "v190",

            "v012"

        ]


        risk_input = pd.DataFrame(

            [

                {

                    "b19": child.b19,

                    "b4": child.b4,

                    "hw70": child.hw70,

                    "hw71": child.hw71,

                    "hw72": child.hw72,

                    "v106": child.v106,

                    "v190": child.v190,

                    "v012": child.v012

                }

            ],

            columns=(

                risk_feature_columns

            )

        )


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

                max(
                    probabilities
                )

            )

            * 100

        )


        risk_probabilities = {}


        for risk_class, probability in zip(

            random_forest_model.classes_,

            probabilities

        ):

            risk_probabilities[

                str(
                    risk_class
                )

            ] = round(

                float(
                    probability
                )

                * 100,

                2

            )


        return {

            "success": True,

            "model": (

                "Random Forest "
                "Malnutrition Risk "
                "Prediction Model"

            ),

            "predicted_risk": (

                str(
                    predicted_risk
                )

            ),

            "confidence_percentage": (

                round(

                    confidence,

                    2

                )

            ),

            "risk_probabilities": (

                risk_probabilities

            )

        }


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

                )

            }

        )


# ==========================================================
# XGBOOST INTERVENTION PREDICTION
# ==========================================================

@app.post(
    "/predict",
    tags=[
        "Prediction"
    ]
)

def predict_intervention(

    child: ChildData,

    db: Session = Depends(
        get_db
    )

):

    try:

        original_risk = (

            child.malnutrition_risk

        )


        model_input_values = {

            "b19": child.b19,

            "b4": child.b4,

            "hw70": child.hw70,

            "hw71": child.hw71,

            "hw72": child.hw72,

            "v106": child.v106,

            "v190": child.v190,

            "v012": child.v012,

            "malnutrition_risk": (

                risk_mapping[

                    original_risk

                ]

            )

        }


        missing_features = [

            feature

            for feature in (

                feature_columns

            )

            if feature not in (

                model_input_values

            )

        ]


        if missing_features:

            raise ValueError(

                "Missing model features: "

                f"{missing_features}"

            )


        input_data = (

            pd.DataFrame(

                [

                    model_input_values

                ]

            )

        )


        input_data = (

            input_data[

                feature_columns

            ]

        )


        for column in (

            feature_columns

        ):

            input_data[

                column

            ] = (

                pd.to_numeric(

                    input_data[

                        column

                    ],

                    errors="coerce"

                )

            )


        if (

            input_data.isnull()

            .any()

            .any()

        ):

            invalid_columns = (

                input_data.columns[

                    input_data

                    .isnull()

                    .any()

                ]

                .tolist()

            )


            raise ValueError(

                "Invalid values found in: "

                f"{invalid_columns}"

            )


        prediction = (

            model.predict(

                input_data

            )[0]

        )


        probabilities = (

            model.predict_proba(

                input_data

            )[0]

        )


        confidence = (

            float(

                max(
                    probabilities
                )

            )

            * 100

        )


        predicted_class = (

            int(
                prediction
            )

        )


        recommended_intervention = (

            intervention_mapping.get(

                predicted_class,

                "Unknown Intervention"

            )

        )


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

                float(
                    probability
                )

                * 100,

                2

            )


        generated_case_id = (

            str(
                uuid.uuid4()
            )

        )


        saved_prediction = (

            create_prediction(

                db,

                {

                    "case_id": (
                        generated_case_id
                    ),

                    "age_months": (
                        child.b19
                    ),

                    "gender": (
                        child.b4
                    ),

                    "height_z": (
                        child.hw70
                    ),

                    "weight_height_z": (
                        child.hw71
                    ),

                    "weight_age_z": (
                        child.hw72
                    ),

                    "mother_education": (
                        child.v106
                    ),

                    "wealth_index": (
                        child.v190
                    ),

                    "mother_age": (
                        child.v012
                    ),

                    "risk_category": (
                        original_risk
                    ),

                    "predicted_class": (
                        predicted_class
                    ),

                    "intervention": (
                        recommended_intervention
                    ),

                    "confidence": (

                        round(

                            confidence,

                            2

                        )

                    ),

                    "district": (
                        None
                    ),

                    "village": (
                        None
                    ),

                    "latitude": (
                        None
                    ),

                    "longitude": (
                        None
                    )

                }

            )

        )


        return {

            "success": True,

            "database_saved": True,

            "database_id": (

                saved_prediction.id

            ),

            "case_id": (

                generated_case_id

            ),

            "risk_category": (

                original_risk

            ),

            "predicted_intervention_class": (

                predicted_class

            ),

            "recommended_intervention": (

                recommended_intervention

            ),

            "confidence_percentage": (

                round(

                    confidence,

                    2

                )

            ),

            "intervention_probabilities": (

                intervention_probabilities

            )

        }


    except HTTPException:

        raise


    except Exception as error:

        db.rollback()


        print(

            "Intervention prediction error:",

            str(error)

        )


        raise HTTPException(

            status_code=500,

            detail={

                "success": False,

                "message": (

                    "Prediction failed. "

                    "Check the backend "

                    "terminal for details."

                )

            }

        )
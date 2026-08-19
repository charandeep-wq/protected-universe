import os
import uuid

import joblib
import pandas as pd

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import text
from sqlalchemy.orm import Session

from database.connection import engine, get_db
from database.crud import create_prediction, get_predictions
from database.models import Base


# ==========================================================
# FASTAPI APPLICATION
# ==========================================================

app = FastAPI(
    title="Malnutrition Intervention Prediction API",
    description=(
        "API for predicting recommended nutrition "
        "interventions using a trained XGBoost model."
    ),
    version="1.0.0"
)


# ==========================================================
# CREATE DATABASE TABLES
# ==========================================================

Base.metadata.create_all(
    bind=engine
)


# ==========================================================
# CORS CONFIGURATION
# ==========================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],

    allow_credentials=True,

    allow_methods=[
        "*"
    ],

    allow_headers=[
        "*"
    ]
)


# ==========================================================
# PROJECT PATHS
# ==========================================================

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)


MODEL_DIR = os.path.join(
    BASE_DIR,
    "saved_models"
)


# ==========================================================
# SAVED MODEL FILE PATHS
# ==========================================================

MODEL_PATH = os.path.join(
    MODEL_DIR,
    "xgboost_model.pkl"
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
    RISK_MAPPING_PATH,
    INTERVENTION_MAPPING_PATH,
    FEATURE_COLUMNS_PATH
]


for file_path in required_files:

    if not os.path.exists(
        file_path
    ):

        raise FileNotFoundError(
            "Required saved file was not found:\n"
            f"{file_path}"
        )


# ==========================================================
# LOAD SAVED MODEL FILES
# ==========================================================

model = joblib.load(
    MODEL_PATH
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
    "\nXGBoost model loaded successfully!"
)

print(
    "Risk mapping loaded successfully!"
)

print(
    "Intervention mapping loaded successfully!"
)

print(
    "Feature columns loaded successfully!"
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
    "\nAPI is ready to accept predictions."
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

    # Child age in months

    b19: float = Field(
        ...,
        ge=0,
        le=120,
        description="Child age in months"
    )


    # Child sex code

    b4: int = Field(
        ...,
        ge=0,
        le=10,
        description="Child sex code"
    )


    # Height-for-age Z-score

    hw70: float = Field(
        ...,
        ge=-10,
        le=10,
        description="Height-for-age Z-score"
    )


    # Weight-for-height Z-score

    hw71: float = Field(
        ...,
        ge=-10,
        le=10,
        description="Weight-for-height Z-score"
    )


    # Weight-for-age Z-score

    hw72: float = Field(
        ...,
        ge=-10,
        le=10,
        description="Weight-for-age Z-score"
    )


    # Mother's education code

    v106: int = Field(
        ...,
        ge=0,
        le=10,
        description="Mother's education code"
    )


    # Household wealth index code

    v190: int = Field(
        ...,
        ge=0,
        le=10,
        description="Household wealth index code"
    )


    # Mother's age

    v012: float = Field(
        ...,
        ge=10,
        le=100,
        description="Mother's age in years"
    )


    # Malnutrition risk category

    malnutrition_risk: str = Field(
        ...,
        description=(
            "Malnutrition risk category. "
            "Example: Low Risk, Moderate Risk, or High Risk"
        )
    )


    # ======================================================
    # VALIDATE RISK CATEGORY
    # ======================================================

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

            risk.lower(): risk

            for risk in risk_mapping.keys()

        }


        if normalized_value not in (
            valid_risk_lookup
        ):

            raise ValueError(
                "Invalid malnutrition risk category. "
                f"Valid categories are: "
                f"{list(risk_mapping.keys())}"
            )


        return (
            valid_risk_lookup[
                normalized_value
            ]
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
            "Prediction API is running successfully!"
        ),

        "api_version": (
            "1.0.0"
        ),

        "documentation": (
            "/docs"
        )

    }


# ==========================================================
# HEALTH CHECK ENDPOINT
# ==========================================================

@app.get(
    "/health",
    tags=[
        "General"
    ]
)

def health_check(
    db: Session = Depends(get_db)
):

    database_status = "Disconnected"

    postgis_status = "Unavailable"


    try:

        db.execute(
            text(
                "SELECT 1"
            )
        )

        database_status = "Connected"


    except Exception:

        database_status = "Disconnected"


    if database_status == "Connected":

        try:

            postgis_result = db.execute(

                text(
                    "SELECT PostGIS_Version()"
                )

            ).scalar()


            if postgis_result:

                postgis_status = "Enabled"


        except Exception:

            postgis_status = "Not Installed"


    return {

        "success": True,

        "status": "healthy",

        "model": (
            "XGBoost Intervention "
            "Recommendation Model"
        ),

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
# MODEL INFORMATION ENDPOINT
# ==========================================================

@app.get(
    "/model-info",
    tags=[
        "Model"
    ]
)

def get_model_information():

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
            feature_columns
        ),

        "number_of_classes": (

            len(
                model.classes_
            )

        ),

        "intervention_classes": (

            {

                str(
                    class_number
                ):

                intervention_mapping[
                    int(
                        class_number
                    )
                ]

                for class_number in (
                    model.classes_
                )

            }

        ),

        "valid_risk_categories": (

            list(
                risk_mapping.keys()
            )

        )

    }


# ==========================================================
# PREDICTION HISTORY ENDPOINT
# ==========================================================

# ==========================================================
# PREDICTION HISTORY ENDPOINT
# ==========================================================

@app.get(
    "/predictions",
    tags=[
        "Prediction History"
    ]
)

def prediction_history(
    db: Session = Depends(get_db)
):

    try:

        data = get_predictions(
            db
        )


        return {

            "success": True,

            "count": (
                len(
                    data
                )
            ),

            "records": [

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

                        if item.created_at

                        else None

                    )

                }

                for item in data

            ]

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
# PREDICTION ENDPOINT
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

        # ==================================================
        # STORE VALIDATED RISK CATEGORY
        # ==================================================

        original_risk = (
            child.malnutrition_risk
        )


        # ==================================================
        # CREATE MODEL INPUT
        # ==================================================

        input_data = pd.DataFrame(

            [

                {

                    "b19": (
                        child.b19
                    ),

                    "b4": (
                        child.b4
                    ),

                    "hw70": (
                        child.hw70
                    ),

                    "hw71": (
                        child.hw71
                    ),

                    "hw72": (
                        child.hw72
                    ),

                    "v106": (
                        child.v106
                    ),

                    "v190": (
                        child.v190
                    ),

                    "v012": (
                        child.v012
                    ),

                    "malnutrition_risk": (

                        risk_mapping[
                            original_risk
                        ]

                    )

                }

            ]

        )


        # ==================================================
        # CHECK REQUIRED MODEL FEATURES
        # ==================================================

        missing_features = [

            feature

            for feature in (
                feature_columns
            )

            if feature not in (
                input_data.columns
            )

        ]


        if missing_features:

            raise ValueError(

                "Missing model features: "

                f"{missing_features}"

            )


        # ==================================================
        # ARRANGE FEATURES IN TRAINING ORDER
        # ==================================================

        input_data = (

            input_data[
                feature_columns
            ]

        )


        # ==================================================
        # CONVERT VALUES TO NUMERIC
        # ==================================================

        for column in (
            feature_columns
        ):

            input_data[
                column
            ] = pd.to_numeric(

                input_data[
                    column
                ],

                errors="coerce"

            )


        # ==================================================
        # CHECK FOR INVALID VALUES
        # ==================================================

        if input_data.isnull().any().any():

            invalid_columns = (

                input_data.columns[

                    input_data.isnull().any()

                ]

                .tolist()

            )


            raise ValueError(

                "Invalid values found in: "

                f"{invalid_columns}"

            )


        # ==================================================
        # MAKE MODEL PREDICTION
        # ==================================================

        prediction = (

            model.predict(

                input_data

            )[0]

        )


        # ==================================================
        # GET MODEL PROBABILITIES
        # ==================================================

        probabilities = (

            model.predict_proba(

                input_data

            )[0]

        )


        # ==================================================
        # CALCULATE CONFIDENCE
        # ==================================================

        confidence = (

            float(

                max(
                    probabilities
                )

            )

            * 100

        )


        # ==================================================
        # GET INTERVENTION
        # ==================================================

        predicted_class = (

            int(
                prediction
            )

        )


        recommended_intervention = (

            intervention_mapping[

                predicted_class

            ]

        )


        # ==================================================
        # CREATE PROBABILITY OUTPUT
        # ==================================================

        intervention_probabilities = {}


        for class_number, probability in zip(

            model.classes_,

            probabilities

        ):

            intervention_name = (

                intervention_mapping[

                    int(
                        class_number
                    )

                ]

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


        # ==================================================
        # GENERATE UNIQUE CASE ID
        # ==================================================

        generated_case_id = (

            str(
                uuid.uuid4()
            )

        )


        # ==================================================
        # SAVE PREDICTION TO POSTGRESQL
        # ==================================================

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
        
        


        # ==================================================
        # RETURN PREDICTION RESPONSE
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
            "Prediction error:",
            str(error)
        )

        raise HTTPException(

            status_code=500,

            detail={

                "success": False,

                "message": (
                    "Prediction failed. "
                    "Check the server terminal "
                    "for the detailed error."
                )

            }

        )
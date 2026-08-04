from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime
)

from datetime import datetime

from .connection import Base


# ==========================================================
# ALL CHILD PREDICTION RECORDS TABLE
# ==========================================================

class ChildPrediction(Base):

    __tablename__ = "child_predictions"


    # ======================================================
    # PRIMARY KEY
    # ======================================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )


    # ======================================================
    # UNIQUE PREDICTION CASE ID
    # ======================================================

    case_id = Column(
        String,
        unique=True,
        index=True,
        nullable=False
    )


    # ======================================================
    # CHILD DETAILS
    # ======================================================

    age_months = Column(
        Float,
        nullable=False
    )


    gender = Column(
        Integer,
        nullable=False
    )


    # ======================================================
    # CHILD GROWTH INDICATORS
    # ======================================================

    height_z = Column(
        Float,
        nullable=False
    )


    weight_height_z = Column(
        Float,
        nullable=False
    )


    weight_age_z = Column(
        Float,
        nullable=False
    )


    # ======================================================
    # MOTHER AND HOUSEHOLD INFORMATION
    # ======================================================

    mother_education = Column(
        Integer,
        nullable=False
    )


    wealth_index = Column(
        Integer,
        nullable=False
    )


    mother_age = Column(
        Float,
        nullable=False
    )


    # ======================================================
    # MACHINE LEARNING PREDICTION OUTPUT
    # ======================================================

    risk_category = Column(
        String,
        nullable=False,
        index=True
    )


    predicted_class = Column(
        Integer,
        nullable=False
    )


    intervention = Column(
        String,
        nullable=False
    )


    confidence = Column(
        Float,
        nullable=False
    )


    # ======================================================
    # LOCATION INFORMATION FOR GIS
    # ======================================================

    district = Column(
        String,
        nullable=True
    )


    village = Column(
        String,
        nullable=True
    )


    latitude = Column(
        Float,
        nullable=True
    )


    longitude = Column(
        Float,
        nullable=True
    )


    # ======================================================
    # RECORD CREATION TIME
    # ======================================================

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )


# ==========================================================
# MALNUTRITION HIGH-RISK CASE MONITORING TABLE
# ==========================================================

class MalnutritionCaseRecord(Base):

    __tablename__ = "malnutrition_case_records"


    # ======================================================
    # PRIMARY KEY
    # ======================================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )


    # ======================================================
    # CHILD INFORMATION
    # ======================================================

    # Temporary child ID.
    # It will become a ForeignKey after the children table
    # is created during the family-management phase.

    child_id = Column(
        Integer,
        nullable=True,
        index=True
    )


    # Temporary child name.
    # This can later be obtained from the children table.

    child_name = Column(
        String,
        nullable=True
    )


    # ======================================================
    # MALNUTRITION RISK INFORMATION
    # ======================================================

    risk_category = Column(
        String,
        nullable=False,
        index=True
    )


    confidence = Column(
        Float,
        nullable=False
    )


    # ======================================================
    # RECOMMENDED INTERVENTION
    # ======================================================

    recommended_intervention = Column(
        String,
        nullable=True
    )


    # ======================================================
    # CASE FOLLOW-UP STATUS
    # ======================================================

    # Possible values:
    # Active
    # Under Monitoring
    # Under Treatment
    # Recovered
    # Closed

    case_status = Column(
        String,
        default="Active",
        nullable=False,
        index=True
    )


    # ======================================================
    # RECORD CREATION TIME
    # ======================================================

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )
# ==========================================================
# USER AUTHENTICATION TABLE
# ==========================================================

class User(Base):

    __tablename__ = "users"


    # ======================================================
    # PRIMARY KEY
    # ======================================================

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )


    # ======================================================
    # USER DETAILS
    # ======================================================

    full_name = Column(
        String,
        nullable=False
    )


    email = Column(
        String,
        unique=True,
        index=True,
        nullable=False
    )


    phone = Column(
        String,
        unique=True,
        index=True,
        nullable=False
    )


    # ======================================================
    # USER ROLE
    # ======================================================

    # Allowed values:
    # healthcare
    # admin
    # individual

    role = Column(
        String,
        nullable=False,
        default="individual"
    )


    # ======================================================
    # SECURITY
    # ======================================================

    hashed_password = Column(
        String,
        nullable=False
    )


    # ======================================================
    # ACCOUNT STATUS
    # ======================================================

    is_active = Column(
        Integer,
        default=1,
        nullable=False
    )


    # ======================================================
    # ACCOUNT CREATION TIME
    # ======================================================

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )
from sqlalchemy import (
    Column,
    Integer,
    String,
    Float,
    DateTime,
    ForeignKey,
    JSON,
    Text,
    Boolean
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
# PERSON TYPE
# ======================================================

    person_type = Column(
    String,
    default="Child",
    nullable=False,
    index=True
)


# ======================================================
# PERSON BASIC DETAILS
# ======================================================

    person_name = Column(
    String,
    nullable=True
)


    age = Column(
    Float,
    nullable=True
)


    state = Column(
    String,
    nullable=True
)
    pregnancy_status = Column(
    String,
    nullable=True
)


    occupation = Column(
    String,
    nullable=True
)


    # ======================================================
    # CHILD DETAILS
    # ======================================================

    age_months = Column(
        Float,
        nullable=True
    )


    gender = Column(
    String,
    nullable=True
)


    # ======================================================
    # CHILD GROWTH INDICATORS
    # ======================================================

    height_z = Column(
        Float,
        nullable=True
    )


    weight_height_z = Column(
        Float,
        nullable=True
    )


    weight_age_z = Column(
        Float,
        nullable=True
    )
    # ======================================================
# ADULT HEALTH PARAMETERS
# ======================================================

    height_cm = Column(
    Float,
    nullable=True
)


    weight_kg = Column(
    Float,
    nullable=True
)


    bmi = Column(
    Float,
    nullable=True
)


    hemoglobin = Column(
    Float,
    nullable=True
)


    # ======================================================
    # MOTHER AND HOUSEHOLD INFORMATION
    # ======================================================

    mother_education = Column(
        Integer,
        nullable=True
    )


    wealth_index = Column(
        Integer,
        nullable=True
    )


    mother_age = Column(
        Float,
        nullable=True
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


    ward = Column(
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
    # ASHA WORKER LOCATION
    # ======================================================

    state = Column(
        String,
        nullable=True
    )


    district = Column(
        String,
        nullable=True
    )


    ward = Column(
        String,
        nullable=True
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


# ==========================================================
# SAVED NUTRITION PLANS TABLE
# ==========================================================

class NutritionPlanRecord(Base):

    __tablename__ = "nutrition_plans"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    case_id = Column(
        String,
        index=True,
        nullable=False
    )

    child_name = Column(
        String,
        nullable=True
    )

    created_by = Column(
        String,
        nullable=True
    )

    risk_category = Column(
        String,
        nullable=False
    )

    risk_probability = Column(
        Float,
        nullable=False
    )

    age_months = Column(
        Float,
        nullable=True
    )

    gender = Column(
        String,
        nullable=True
    )

    weight = Column(
        Float,
        nullable=True
    )

    height = Column(
        Float,
        nullable=True
    )

    muac = Column(
        Float,
        nullable=True
    )

    dietary_preference = Column(
        String,
        nullable=True
    )

    nutritional_focus = Column(
        String,
        nullable=True
    )

    daily_meals = Column(
        String,
        nullable=True
    )

    recommendations = Column(
        String,
        nullable=True
    )

    intervention = Column(
        String,
        nullable=True
    )

    follow_up_date = Column(
        String,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )


# ==========================================================
# LONGITUDINAL CHILD GROWTH MEASUREMENTS TABLE
# ==========================================================

class GrowthMeasurementRecord(Base):

    __tablename__ = "growth_measurements"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    case_id = Column(
        String,
        index=True,
        nullable=False
    )

    measurement_date = Column(
        String,
        nullable=False,
        index=True
    )

    age_months = Column(
        Float,
        nullable=True
    )

    weight_kg = Column(
        Float,
        nullable=False
    )

    height_cm = Column(
        Float,
        nullable=False
    )

    muac_cm = Column(
        Float,
        nullable=True
    )

    head_circumference_cm = Column(
        Float,
        nullable=True
    )

    bmi = Column(
        Float,
        nullable=True
    )

    haz = Column(
        Float,
        nullable=True
    )

    whz = Column(
        Float,
        nullable=True
    )

    waz = Column(
        Float,
        nullable=True
    )

    growth_status = Column(
        String,
        default="Stable",
        nullable=False
    )

    notes = Column(
        String,
        nullable=True
    )

    recorded_by = Column(
        String,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )


# ==========================================================
# CHILD GROWTH FOLLOW-UP MONITORING TABLE
# ==========================================================

class GrowthFollowUpRecord(Base):

    __tablename__ = "growth_followups"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    case_id = Column(
        String,
        index=True,
        nullable=False
    )

    follow_up_date = Column(
        String,
        nullable=False
    )

    reason = Column(
        String,
        nullable=True
    )

    priority = Column(
        String,
        default="Routine",
        nullable=False
    )

    notes = Column(
        String,
        nullable=True
    )

    status = Column(
        String,
        default="Scheduled",
        nullable=False,
        index=True
    )

    scheduled_by = Column(
        String,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )


# ==========================================================
# WARD MASTER TABLE (LGD Official Structure)
# ==========================================================

class WardMaster(Base):
    __tablename__ = "ward_master"

    id = Column(Integer, primary_key=True, index=True)
    state_code = Column(String, index=True, nullable=True)
    state_name = Column(String, index=True, nullable=False)
    district_code = Column(String, index=True, nullable=True)
    district_name = Column(String, index=True, nullable=False)
    local_body_code = Column(String, index=True, nullable=True)
    local_body_name = Column(String, index=True, nullable=False)
    ward_code = Column(String, unique=True, index=True, nullable=False)
    ward_name = Column(String, nullable=False)
    ward_type = Column(String, default="Urban/Rural", nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


# ==========================================================
# WARD DEMOGRAPHICS TABLE
# ==========================================================

class WardDemographics(Base):
    __tablename__ = "ward_demographics"

    id = Column(Integer, primary_key=True, index=True)
    ward_code = Column(String, ForeignKey("ward_master.ward_code"), unique=True, index=True, nullable=False)
    population = Column(Integer, nullable=True)
    children_0_6 = Column(Integer, nullable=True)
    female_population = Column(Integer, nullable=True)
    literacy_rate = Column(Float, nullable=True)
    households = Column(Integer, nullable=True)
    additional_indicators = Column(JSON, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


# ==========================================================
# NFHS-5 DISTRICT INDICATORS TABLE
# ==========================================================

class NFHS5DistrictIndicators(Base):
    __tablename__ = "nfhs5_district_indicators"

    id = Column(Integer, primary_key=True, index=True)
    state_code = Column(String, index=True, nullable=True)
    state_name = Column(String, index=True, nullable=False)
    district_code = Column(String, index=True, nullable=True)
    district_name = Column(String, index=True, nullable=False)

    stunting_pct = Column(Float, nullable=True)
    wasting_pct = Column(Float, nullable=True)
    severe_wasting_pct = Column(Float, nullable=True)
    underweight_pct = Column(Float, nullable=True)
    child_anemia_pct = Column(Float, nullable=True)
    maternal_bmi_low_pct = Column(Float, nullable=True)
    maternal_anemia_pct = Column(Float, nullable=True)
    inadequate_diet_pct = Column(Float, nullable=True)
    improved_water_pct = Column(Float, nullable=True)
    improved_sanitation_pct = Column(Float, nullable=True)
    clean_fuel_pct = Column(Float, nullable=True)
    female_literacy_pct = Column(Float, nullable=True)
    risk_score = Column(Float, nullable=True)
    risk_category = Column(String, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, nullable=False)


# ==========================================================
# WARD RISK DATA TABLE
# ==========================================================

class WardRiskData(Base):
    __tablename__ = "ward_risk_data"

    id = Column(Integer, primary_key=True, index=True)
    ward_code = Column(String, ForeignKey("ward_master.ward_code"), unique=True, index=True, nullable=False)
    nfhs5_district_risk = Column(Float, nullable=True)
    ward_demographic_risk = Column(Float, nullable=True)
    nutri_registered_children = Column(Integer, default=0, nullable=False)
    low_risk_children = Column(Integer, default=0, nullable=False)
    moderate_risk_children = Column(Integer, default=0, nullable=False)
    high_risk_children = Column(Integer, default=0, nullable=False)
    severe_risk_children = Column(Integer, default=0, nullable=False)
    final_risk_score = Column(Float, nullable=True)
    risk_category = Column(String, default="Insufficient Data", nullable=False)
    data_completeness = Column(Float, default=0.0, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


# ==========================================================
# NOTIFICATIONS TABLE
# ==========================================================

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )

    child_id = Column(
        Integer,
        nullable=True,
        index=True
    )

    case_id = Column(
        String,
        nullable=True,
        index=True
    )

    type = Column(
        String,
        nullable=False,
        index=True
    )

    title = Column(
        String,
        nullable=False
    )

    message = Column(
        Text,
        nullable=False
    )

    priority = Column(
        String,
        default="info",
        nullable=False,
        index=True
    )

    is_read = Column(
        Boolean,
        default=False,
        nullable=False,
        index=True
    )

    action_url = Column(
        String,
        nullable=True
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
        index=True
    )


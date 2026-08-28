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

    # User who recorded this prediction
    created_by_user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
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
    # GOOGLE & PROFILE DETAILS
    # ======================================================

    google_id = Column(
        String,
        nullable=True,
        index=True
    )

    profile_picture = Column(
        String,
        nullable=True
    )

    email_verified = Column(
        Boolean,
        default=True,
        nullable=False
    )

    last_login_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=True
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


# ==========================================================
# ADMIN SCOPE TABLE — Geographic Authorization
# ==========================================================

class AdminScope(Base):
    """
    Defines the geographic authority scope for district_admin users.
    A district_admin can only manage data within their assigned
    state + district.

    head_admin accounts bypass this table (global access).
    asha_worker accounts inherit the district of their managing admin.
    """
    __tablename__ = "admin_scopes"

    id = Column(Integer, primary_key=True, index=True)

    # The district_admin whose scope this defines
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False,
        index=True
    )

    state = Column(String, nullable=False)
    district = Column(String, nullable=False)
    local_body = Column(String, nullable=True)    # Optional local-body restriction
    ward_pattern = Column(String, nullable=True)   # Optional ward wildcard

    # Which head_admin created this scope
    created_by_head_admin_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True
    )

    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)


# ==========================================================
# AUDIT LOG TABLE — Security Event Tracking
# ==========================================================

class AuditLog(Base):
    """
    Immutable audit trail for security-relevant events.
    Records are never deleted or updated — only appended.

    Key events logged:
    - USER_LOGIN, USER_LOGOUT, GOOGLE_LOGIN
    - ACCOUNT_CREATED, ACCOUNT_DEACTIVATED
    - SCREENING_CREATED, SCREENING_VIEWED
    - ADMIN_CREATED, WORKER_CREATED
    - ACCESS_DENIED (403 events)
    - ADMIN_SCOPE_CHANGED
    """
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)

    # Who performed the action
    actor_user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=True,
        index=True
    )
    actor_role = Column(String, nullable=True, index=True)
    actor_email = Column(String, nullable=True)

    # What happened
    action = Column(String, nullable=False, index=True)  # e.g. "USER_LOGIN"
    outcome = Column(String, default="SUCCESS", nullable=False)  # "SUCCESS" | "FAILURE"

    # What/who was targeted
    target_type = Column(String, nullable=True)   # e.g. "User", "ChildPrediction"
    target_id = Column(String, nullable=True)     # e.g. the case_id or user_id

    # Geographic context at time of action
    actor_state = Column(String, nullable=True)
    actor_district = Column(String, nullable=True)

    # IP address (populated by middleware if available)
    ip_address = Column(String, nullable=True)

    # Extra structured data
    metadata_json = Column(JSON, nullable=True)

    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False,
        index=True
    )


# ==========================================================
# WORKER ASSIGNMENT TABLE — Admin-provisioned accounts
# ==========================================================

class WorkerAssignment(Base):
    """
    Tracks which head_admin or district_admin provisioned an
    asha_worker or district_admin account. Prevents orphaned
    accounts and enables de-provisioning.
    """
    __tablename__ = "worker_assignments"

    id = Column(Integer, primary_key=True, index=True)

    # The worker being assigned
    worker_user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    # The admin who assigned this worker
    assigned_by_user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True
    )

    # Assignment geographic scope
    state = Column(String, nullable=False)
    district = Column(String, nullable=False)
    ward = Column(String, nullable=True)

    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    deactivated_at = Column(DateTime, nullable=True)


# ==========================================================
# WARD SURVEY TABLE
# ==========================================================

class WardSurvey(Base):
    __tablename__ = "ward_surveys"

    id = Column(Integer, primary_key=True, index=True)
    
    survey_id = Column(String, unique=True, index=True, nullable=False)
    
    # Optional reference to a specific household or patient
    patient_reference = Column(String, nullable=True, index=True)
    
    # The ASHA Worker who submitted the survey
    asha_worker_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    
    # Geographic scope
    state = Column(String, nullable=False)
    district = Column(String, nullable=False)
    ward = Column(String, nullable=False)
    
    # Survey Data Payload
    household_info = Column(JSON, nullable=True)
    beneficiary_counts = Column(JSON, nullable=True)
    
    children_screened = Column(Integer, default=0, nullable=False)
    high_risk_cases = Column(Integer, default=0, nullable=False)
    
    observations = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
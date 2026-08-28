# =====================================================
# DATABASE CRUD OPERATIONS
# Malnutrition Risk Mapping & Intervention Recommender
# =====================================================

from datetime import datetime, timedelta
from sqlalchemy import or_
from sqlalchemy.orm import Session

from .models import (
    ChildPrediction,
    MalnutritionCaseRecord,
    User,
    NutritionPlanRecord,
    GrowthMeasurementRecord,
    GrowthFollowUpRecord,
    Notification,
    AdminScope,
    AuditLog,
    WorkerAssignment,
    WardSurvey,
)




# =====================================================
# VALID MALNUTRITION CASE STATUSES
# =====================================================

VALID_CASE_STATUSES = [
    "Active",
    "Under Monitoring",
    "Under Treatment",
    "Recovered",
    "Closed"
]


# =====================================================
# CREATE NEW PREDICTION
# =====================================================

def create_prediction(
    db: Session,
    data: dict
) -> ChildPrediction:

    try:

        prediction = ChildPrediction(
            **data
        )

        db.add(
            prediction
        )

        db.commit()

        db.refresh(
            prediction
        )

        return prediction

    except Exception:

        db.rollback()

        raise


# =====================================================
# GET ALL PREDICTION HISTORY
# =====================================================

def get_predictions(
    db: Session,
    current_user: User = None
) -> list[ChildPrediction]:

    query = db.query(ChildPrediction)
    
    if current_user:
        if current_user.role in ("parent", "guide"):
            query = query.filter(ChildPrediction.created_by_user_id == current_user.id)
        elif current_user.role in ("asha_worker", "district_admin"):
            if current_user.district:
                query = query.filter(ChildPrediction.district.ilike(current_user.district))
                if current_user.state:
                    query = query.filter(ChildPrediction.state.ilike(current_user.state))

    return query.order_by(ChildPrediction.created_at.desc()).all()


# =====================================================
# GET PREDICTION USING CASE ID
# =====================================================

def get_prediction_by_case_id(
    db: Session,
    case_id: str
) -> ChildPrediction | None:

    return (

        db.query(
            ChildPrediction
        )

        .filter(
            ChildPrediction.case_id == case_id
        )

        .first()

    )


# =====================================================
# DELETE PREDICTION USING CASE ID
# =====================================================

def delete_prediction(
    db: Session,
    case_id: str
) -> bool:

    try:

        prediction = (

            db.query(
                ChildPrediction
            )

            .filter(
                ChildPrediction.case_id == case_id
            )

            .first()

        )


        # Prediction does not exist

        if prediction is None:

            return False


        # Delete prediction

        db.delete(
            prediction
        )

        db.commit()

        return True


    except Exception:

        db.rollback()

        raise


# =====================================================
# CREATE HIGH-RISK MALNUTRITION CASE
# =====================================================

def create_malnutrition_case(
    db: Session,
    data: dict
) -> MalnutritionCaseRecord:

    try:

        case_record = (

            MalnutritionCaseRecord(
                **data
            )

        )

        db.add(
            case_record
        )

        db.commit()

        db.refresh(
            case_record
        )

        return case_record


    except Exception:

        db.rollback()

        raise


# =====================================================
# GET ALL MALNUTRITION CASE RECORDS
# =====================================================

def get_malnutrition_cases(
    db: Session
) -> list[MalnutritionCaseRecord]:

    return (

        db.query(
            MalnutritionCaseRecord
        )

        .order_by(
            MalnutritionCaseRecord.created_at.desc()
        )

        .all()

    )


# =====================================================
# GET MALNUTRITION CASE USING DATABASE ID
# =====================================================

def get_malnutrition_case_by_id(
    db: Session,
    case_record_id: int
) -> MalnutritionCaseRecord | None:

    return (

        db.query(
            MalnutritionCaseRecord
        )

        .filter(
            MalnutritionCaseRecord.id
            == case_record_id
        )

        .first()

    )


# =====================================================
# GET MALNUTRITION CASES USING STATUS
# =====================================================

def get_malnutrition_cases_by_status(
    db: Session,
    case_status: str
) -> list[MalnutritionCaseRecord]:

    return (

        db.query(
            MalnutritionCaseRecord
        )

        .filter(
            MalnutritionCaseRecord.case_status
            == case_status
        )

        .order_by(
            MalnutritionCaseRecord.created_at.desc()
        )

        .all()

    )


# =====================================================
# UPDATE MALNUTRITION CASE STATUS
# =====================================================

def update_malnutrition_case_status(
    db: Session,
    case_record_id: int,
    new_status: str
) -> MalnutritionCaseRecord | None:

    try:

        # Validate status

        if new_status not in (
            VALID_CASE_STATUSES
        ):

            raise ValueError(

                "Invalid case status. "

                f"Valid statuses are: "

                f"{VALID_CASE_STATUSES}"

            )


        # Find the case

        case_record = (

            db.query(
                MalnutritionCaseRecord
            )

            .filter(

                MalnutritionCaseRecord.id
                == case_record_id

            )

            .first()

        )


        # Case does not exist

        if case_record is None:

            return None


        # Update status

        case_record.case_status = (
            new_status
        )


        # Save changes

        db.commit()

        db.refresh(
            case_record
        )


        return case_record


    except Exception:

        db.rollback()

        raise


# =====================================================
# DELETE MALNUTRITION CASE USING DATABASE ID
# =====================================================

def delete_malnutrition_case(
    db: Session,
    case_record_id: int
) -> bool:

    try:

        case_record = (

            db.query(
                MalnutritionCaseRecord
            )

            .filter(

                MalnutritionCaseRecord.id
                == case_record_id

            )

            .first()

        )


        # Case does not exist

        if case_record is None:

            return False


        # Delete case

        db.delete(
            case_record
        )

        db.commit()

        return True


    except Exception:

        db.rollback()

        raise
# =====================================================
# USER AUTHENTICATION CRUD OPERATIONS
# =====================================================


# =====================================================
# CREATE NEW USER
# =====================================================

def create_user(
    db: Session,
    full_name: str,
    email: str,
    phone: str,
    role: str,
    hashed_password: str,
    state: str = None,
    district: str = None,
    ward: str = None
) -> User:

    try:

        user = User(

            full_name=full_name,

            email=email.lower().strip(),

            phone=phone.strip(),

            role=role,

            hashed_password=hashed_password,
            
            state=state,

            district=district,

            ward=ward,

        )


        db.add(
            user
        )


        db.commit()


        db.refresh(
            user
        )
        print(
    "User created successfully:",
    user.id,
    user.email
)


        return user


    except Exception:

        db.rollback()

        raise


# =====================================================
# GET USER USING EMAIL
# =====================================================

def get_user_by_email(
    db: Session,
    email: str
) -> User | None:

    return (

        db.query(
            User
        )

        .filter(

            User.email
            == email.lower().strip()

        )

        .first()

    )


# =====================================================
# GET USER USING PHONE
# =====================================================

def get_user_by_phone(
    db: Session,
    phone: str
) -> User | None:

    return (

        db.query(
            User
        )

        .filter(

            User.phone
            == phone.strip()

        )

        .first()

    )


# =====================================================
# GET USER USING DATABASE ID
# =====================================================

def get_user_by_id(
    db: Session,
    user_id: int
) -> User | None:

    return (

        db.query(
            User
        )

        .filter(

            User.id
            == user_id

        )

        .first()

    )


# =====================================================
# NUTRITION PLAN CRUD OPERATIONS
# =====================================================

def create_nutrition_plan(
    db: Session,
    data: dict
) -> NutritionPlanRecord:
    try:
        plan = NutritionPlanRecord(**data)
        db.add(plan)
        db.commit()
        db.refresh(plan)
        return plan
    except Exception:
        db.rollback()
        raise


def get_nutrition_plans(
    db: Session
) -> list[NutritionPlanRecord]:
    return (
        db.query(NutritionPlanRecord)
        .order_by(NutritionPlanRecord.created_at.desc())
        .all()
    )


def get_nutrition_plan_by_case_id(
    db: Session,
    case_id: str
) -> NutritionPlanRecord | None:
    return (
        db.query(NutritionPlanRecord)
        .filter(NutritionPlanRecord.case_id == case_id)
        .order_by(NutritionPlanRecord.created_at.desc())
        .first()
    )


def get_nutrition_plan_by_id(
    db: Session,
    plan_id: int
) -> NutritionPlanRecord | None:
    return (
        db.query(NutritionPlanRecord)
        .filter(NutritionPlanRecord.id == plan_id)
        .first()
    )


def delete_nutrition_plan(
    db: Session,
    plan_id: int
) -> bool:
    try:
        plan = (
            db.query(NutritionPlanRecord)
            .filter(NutritionPlanRecord.id == plan_id)
            .first()
        )
        if plan is None:
            return False
        db.delete(plan)
        db.commit()
        return True
    except Exception:
        db.rollback()
        raise


# =====================================================
# GROWTH MEASUREMENTS CRUD OPERATIONS
# =====================================================

def create_growth_measurement(
    db: Session,
    data: dict
) -> GrowthMeasurementRecord:
    try:
        measurement = GrowthMeasurementRecord(**data)
        db.add(measurement)
        db.commit()
        db.refresh(measurement)
        return measurement
    except Exception:
        db.rollback()
        raise


def get_growth_measurements_by_case_id(
    db: Session,
    case_id: str
) -> list[GrowthMeasurementRecord]:
    return (
        db.query(GrowthMeasurementRecord)
        .filter(GrowthMeasurementRecord.case_id == case_id)
        .order_by(GrowthMeasurementRecord.measurement_date.asc())
        .all()
    )


def get_latest_growth_measurement(
    db: Session,
    case_id: str
) -> GrowthMeasurementRecord | None:
    return (
        db.query(GrowthMeasurementRecord)
        .filter(GrowthMeasurementRecord.case_id == case_id)
        .order_by(GrowthMeasurementRecord.measurement_date.desc(), GrowthMeasurementRecord.id.desc())
        .first()
    )


def delete_growth_measurement(
    db: Session,
    measurement_id: int
) -> bool:
    try:
        record = (
            db.query(GrowthMeasurementRecord)
            .filter(GrowthMeasurementRecord.id == measurement_id)
            .first()
        )
        if record is None:
            return False
        db.delete(record)
        db.commit()
        return True
    except Exception:
        db.rollback()
        raise


# =====================================================
# GROWTH FOLLOW-UPS CRUD OPERATIONS
# =====================================================

def create_growth_followup(
    db: Session,
    data: dict
) -> GrowthFollowUpRecord:
    try:
        followup = GrowthFollowUpRecord(**data)
        db.add(followup)
        db.commit()
        db.refresh(followup)
        return followup
    except Exception:
        db.rollback()
        raise


def get_growth_followups_by_case_id(
    db: Session,
    case_id: str
) -> list[GrowthFollowUpRecord]:
    return (
        db.query(GrowthFollowUpRecord)
        .filter(GrowthFollowUpRecord.case_id == case_id)
        .order_by(GrowthFollowUpRecord.follow_up_date.desc())
        .all()
    )


# =====================================================
# NOTIFICATION CRUD OPERATIONS
# =====================================================

def create_notification(
    db: Session,
    data: dict
) -> Notification:
    try:
        notification = Notification(**data)
        db.add(notification)
        db.commit()
        db.refresh(notification)
        return notification
    except Exception as err:
        db.rollback()
        print(f"Error creating notification: {err}")
        raise


def get_user_notifications(
    db: Session,
    user_id: int | None = None,
    unread_only: bool = False,
    priority: str | None = None,
    notification_type: str | None = None,
    limit: int = 50,
    offset: int = 0
) -> list[Notification]:
    query = db.query(Notification)

    if user_id is not None:
        query = query.filter(
            or_(
                Notification.user_id == user_id,
                Notification.user_id.is_(None)
            )
        )

    if unread_only:
        query = query.filter(Notification.is_read == False)

    if priority and priority.lower() != "all":
        query = query.filter(Notification.priority == priority.lower())

    if notification_type and notification_type.lower() != "all":
        query = query.filter(Notification.type == notification_type.upper())

    return (
        query.order_by(Notification.created_at.desc())
        .offset(offset)
        .limit(limit)
        .all()
    )


def get_unread_notification_count(
    db: Session,
    user_id: int | None = None
) -> int:
    query = db.query(Notification).filter(Notification.is_read == False)
    if user_id is not None:
        query = query.filter(
            or_(
                Notification.user_id == user_id,
                Notification.user_id.is_(None)
            )
        )
    return query.count()


def mark_notification_as_read(
    db: Session,
    notification_id: int,
    user_id: int | None = None
) -> Notification | None:
    query = db.query(Notification).filter(Notification.id == notification_id)
    if user_id is not None:
        query = query.filter(
            or_(
                Notification.user_id == user_id,
                Notification.user_id.is_(None)
            )
        )
    notification = query.first()
    if notification:
        notification.is_read = True
        db.commit()
        db.refresh(notification)
        return notification
    return None


def mark_all_notifications_as_read(
    db: Session,
    user_id: int | None = None
) -> int:
    query = db.query(Notification).filter(Notification.is_read == False)
    if user_id is not None:
        query = query.filter(
            or_(
                Notification.user_id == user_id,
                Notification.user_id.is_(None)
            )
        )
    updated_count = query.update({Notification.is_read: True}, synchronize_session=False)
    db.commit()
    return updated_count


def delete_notification(
    db: Session,
    notification_id: int,
    user_id: int | None = None
) -> bool:
    query = db.query(Notification).filter(Notification.id == notification_id)
    if user_id is not None:
        query = query.filter(
            or_(
                Notification.user_id == user_id,
                Notification.user_id.is_(None)
            )
        )
    notification = query.first()
    if notification:
        db.delete(notification)
        db.commit()
        return True
    return False


def has_recent_duplicate_notification(
    db: Session,
    notification_type: str,
    user_id: int | None = None,
    case_id: str | None = None,
    time_window_minutes: int = 60
) -> bool:
    cutoff_time = datetime.utcnow() - timedelta(minutes=time_window_minutes)
    query = db.query(Notification).filter(
        Notification.type == notification_type,
        Notification.created_at >= cutoff_time
    )

    if user_id is not None:
        query = query.filter(Notification.user_id == user_id)

    if case_id is not None:
        query = query.filter(Notification.case_id == case_id)

    return query.first() is not None


# =====================================================
# AUDIT LOG CRUD
# =====================================================

def write_audit_log(
    db: Session,
    action: str,
    outcome: str = "SUCCESS",
    actor_user_id: int | None = None,
    actor_role: str | None = None,
    actor_email: str | None = None,
    actor_state: str | None = None,
    actor_district: str | None = None,
    target_type: str | None = None,
    target_id: str | None = None,
    ip_address: str | None = None,
    metadata_json: dict | None = None,
) -> AuditLog:
    """Append an immutable audit event. Never fails silently."""
    try:
        entry = AuditLog(
            action=action,
            outcome=outcome,
            actor_user_id=actor_user_id,
            actor_role=actor_role,
            actor_email=actor_email,
            actor_state=actor_state,
            actor_district=actor_district,
            target_type=target_type,
            target_id=str(target_id) if target_id is not None else None,
            ip_address=ip_address,
            metadata_json=metadata_json,
        )
        db.add(entry)
        db.commit()
        db.refresh(entry)
        return entry
    except Exception as e:
        db.rollback()
        print(f"[AuditLog WARNING] Failed to write audit event '{action}': {e}")
        raise


def get_audit_logs(
    db: Session,
    limit: int = 100,
    offset: int = 0,
    actor_user_id: int | None = None,
    action: str | None = None,
) -> list[AuditLog]:
    """Paginated audit log retrieval for head_admin."""
    query = db.query(AuditLog).order_by(AuditLog.created_at.desc())
    if actor_user_id:
        query = query.filter(AuditLog.actor_user_id == actor_user_id)
    if action:
        query = query.filter(AuditLog.action == action)
    return query.offset(offset).limit(limit).all()


# =====================================================
# ADMIN SCOPE CRUD
# =====================================================

def create_admin_scope(
    db: Session,
    user_id: int,
    state: str,
    district: str,
    created_by_head_admin_id: int,
    local_body: str | None = None,
    ward_pattern: str | None = None,
) -> AdminScope:
    """Create or replace an AdminScope record for a district_admin."""
    try:
        # Remove existing scope if any
        existing = db.query(AdminScope).filter(AdminScope.user_id == user_id).first()
        if existing:
            db.delete(existing)
            db.flush()

        scope = AdminScope(
            user_id=user_id,
            state=state,
            district=district,
            local_body=local_body,
            ward_pattern=ward_pattern,
            created_by_head_admin_id=created_by_head_admin_id,
        )
        db.add(scope)
        db.commit()
        db.refresh(scope)
        return scope
    except Exception:
        db.rollback()
        raise


def get_admin_scope(db: Session, user_id: int) -> AdminScope | None:
    return db.query(AdminScope).filter(AdminScope.user_id == user_id, AdminScope.is_active == True).first()


# =====================================================
# WORKER ASSIGNMENT CRUD
# =====================================================

def create_worker_assignment(
    db: Session,
    worker_user_id: int,
    assigned_by_user_id: int,
    state: str,
    district: str,
    ward: str | None = None,
) -> WorkerAssignment:
    """Track who assigned a worker and in which scope."""
    try:
        assignment = WorkerAssignment(
            worker_user_id=worker_user_id,
            assigned_by_user_id=assigned_by_user_id,
            state=state,
            district=district,
            ward=ward,
        )
        db.add(assignment)
        db.commit()
        db.refresh(assignment)
        return assignment
    except Exception:
        db.rollback()
        raise


# =====================================================
# GET ALL USERS (head_admin)
# =====================================================

def get_all_users(
    db: Session,
    role: str | None = None,
    district: str | None = None,
    limit: int = 200,
    offset: int = 0,
) -> list[User]:
    """List users, optionally filtered by role and district."""
    query = db.query(User).order_by(User.created_at.desc())
    if role:
        query = query.filter(User.role == role)
    if district:
        query = query.filter(User.district == district)
    return query.offset(offset).limit(limit).all()


# =====================================================
# WARD SURVEY CRUD
# =====================================================

def create_ward_survey(
    db: Session,
    data: dict
) -> WardSurvey:
    try:
        survey = WardSurvey(**data)
        db.add(survey)
        db.commit()
        db.refresh(survey)
        return survey
    except Exception:
        db.rollback()
        raise


def get_ward_surveys(
    db: Session,
    current_user: User = None,
) -> list[WardSurvey]:
    query = db.query(WardSurvey)
    
    if current_user:
        if current_user.role in ("parent", "guide"):
            # Parents shouldn't generally see ward surveys, but if needed, restrict to nothing
            return []
        elif current_user.role in ("asha_worker", "district_admin"):
            if current_user.district:
                query = query.filter(WardSurvey.district.ilike(current_user.district))
                if current_user.state:
                    query = query.filter(WardSurvey.state.ilike(current_user.state))
                    
    return query.order_by(WardSurvey.created_at.desc()).all()


def get_ward_survey_by_id(
    db: Session,
    survey_id: str
) -> WardSurvey | None:
    return db.query(WardSurvey).filter(WardSurvey.survey_id == survey_id).first()

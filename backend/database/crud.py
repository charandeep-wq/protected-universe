# =====================================================
# DATABASE CRUD OPERATIONS
# Malnutrition Risk Mapping & Intervention Recommender
# =====================================================

from sqlalchemy.orm import Session

from .models import (
    ChildPrediction,
    MalnutritionCaseRecord,
    User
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
    db: Session
) -> list[ChildPrediction]:

    return (

        db.query(
            ChildPrediction
        )

        .order_by(
            ChildPrediction.created_at.desc()
        )

        .all()

    )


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
    hashed_password: str
) -> User:

    try:

        user = User(

            full_name=full_name,

            email=email.lower().strip(),

            phone=phone.strip(),

            role=role,

            hashed_password=hashed_password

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
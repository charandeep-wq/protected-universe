from sqlalchemy.orm import Session
import logging

from database.crud import (
    create_notification,
    has_recent_duplicate_notification,
    get_predictions
)
from database.models import ChildPrediction

logger = logging.getLogger("nutrimap.notifications")

# Constant Notification Types
class NotificationType:
    HIGH_RISK = "HIGH_RISK"
    SEVERE_RISK = "SEVERE_RISK"
    RISK_INCREASED = "RISK_INCREASED"
    FOLLOWUP_DUE = "FOLLOWUP_DUE"
    FOLLOWUP_OVERDUE = "FOLLOWUP_OVERDUE"
    GROWTH_ALERT = "GROWTH_ALERT"
    NUTRITION_PLAN = "NUTRITION_PLAN"
    INTERVENTION_REQUIRED = "INTERVENTION_REQUIRED"
    AREA_RISK_ALERT = "AREA_RISK_ALERT"
    SYSTEM_ALERT = "SYSTEM_ALERT"
    INFO = "INFO"


# Priority Levels
class Priority:
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    INFO = "info"


def process_risk_prediction_event(
    db: Session,
    prediction_record: ChildPrediction,
    user_id: int | None = None
):
    """
    Evaluates ML prediction results and creates appropriate notifications.
    Performs risk change detection if previous historical records exist.
    """
    try:
        case_id = prediction_record.case_id
        child_label = prediction_record.person_name or f"Child #{case_id[:8]}"
        current_risk = (prediction_record.risk_category or "").strip()

        # Check previous prediction for this case / child to detect changes
        previous_record = None
        all_records = get_predictions(db)
        existing_for_child = [
            r for r in all_records
            if r.case_id == case_id and r.id != prediction_record.id
        ]
        if existing_for_child:
            previous_record = existing_for_child[0]

        # 1. Change Detection Logic
        if previous_record:
            prev_risk = (previous_record.risk_category or "").strip()
            if prev_risk != current_risk:
                if current_risk.lower() in ["high risk", "high"] and prev_risk.lower() in ["moderate risk", "moderate", "low risk", "low"]:
                    create_notification(db, {
                        "user_id": user_id,
                        "child_id": prediction_record.id,
                        "case_id": case_id,
                        "type": NotificationType.RISK_INCREASED,
                        "title": "Risk Increased",
                        "message": f"{child_label} has deteriorated from {prev_risk} to {current_risk}.",
                        "priority": Priority.HIGH,
                        "action_url": "/prediction-history"
                    })
                elif current_risk.lower() in ["severe risk", "severe", "severely malnourished"] and prev_risk.lower() not in ["severe risk", "severe", "severely malnourished"]:
                    create_notification(db, {
                        "user_id": user_id,
                        "child_id": prediction_record.id,
                        "case_id": case_id,
                        "type": NotificationType.SEVERE_RISK,
                        "title": "Severe Risk Alert",
                        "message": f"Critical escalation! {child_label} risk changed from {prev_risk} to {current_risk}.",
                        "priority": Priority.CRITICAL,
                        "action_url": "/prediction-history"
                    })
                elif prev_risk.lower() in ["high risk", "high", "severe risk", "severe"] and current_risk.lower() in ["moderate risk", "moderate", "low risk", "low"]:
                    create_notification(db, {
                        "user_id": user_id,
                        "child_id": prediction_record.id,
                        "case_id": case_id,
                        "type": NotificationType.INFO,
                        "title": "Risk Improvement",
                        "message": f"Positive response! {child_label} risk improved from {prev_risk} to {current_risk}.",
                        "priority": Priority.INFO,
                        "action_url": "/prediction-history"
                    })

        # 2. Risk Level Notifications (Single Event Evaluation)
        risk_lower = current_risk.lower()

        if "severe" in risk_lower or "critical" in risk_lower:
            if not has_recent_duplicate_notification(db, NotificationType.SEVERE_RISK, user_id=user_id, case_id=case_id, time_window_minutes=30):
                create_notification(db, {
                    "user_id": user_id,
                    "child_id": prediction_record.id,
                    "case_id": case_id,
                    "type": NotificationType.SEVERE_RISK,
                    "title": "Severe Risk Detected",
                    "message": f"{child_label} requires immediate clinical attention.",
                    "priority": Priority.CRITICAL,
                    "action_url": "/prediction-history"
                })

        elif "high" in risk_lower:
            if not has_recent_duplicate_notification(db, NotificationType.HIGH_RISK, user_id=user_id, case_id=case_id, time_window_minutes=30):
                create_notification(db, {
                    "user_id": user_id,
                    "child_id": prediction_record.id,
                    "case_id": case_id,
                    "type": NotificationType.HIGH_RISK,
                    "title": "High Risk Detected",
                    "message": f"{child_label} has been classified as High Risk and requires follow-up.",
                    "priority": Priority.HIGH,
                    "action_url": "/prediction-history"
                })

        elif "moderate" in risk_lower or "medium" in risk_lower:
            if not has_recent_duplicate_notification(db, NotificationType.INFO, user_id=user_id, case_id=case_id, time_window_minutes=60):
                create_notification(db, {
                    "user_id": user_id,
                    "child_id": prediction_record.id,
                    "case_id": case_id,
                    "type": NotificationType.INFO,
                    "title": "Moderate Risk Monitored",
                    "message": f"{child_label} classified as Moderate Risk and scheduled for growth tracking.",
                    "priority": Priority.MEDIUM,
                    "action_url": "/prediction-history"
                })

    except Exception as err:
        logger.error(f"Error generating risk prediction notification: {err}")


def process_nutrition_plan_event(
    db: Session,
    case_id: str,
    child_name: str | None = None,
    user_id: int | None = None
):
    """
    Triggers notification when a new nutrition plan is generated.
    """
    try:
        if has_recent_duplicate_notification(db, NotificationType.NUTRITION_PLAN, user_id=user_id, case_id=case_id, time_window_minutes=15):
            return

        display_name = child_name or f"Child #{case_id[:8]}"
        create_notification(db, {
            "user_id": user_id,
            "case_id": case_id,
            "type": NotificationType.NUTRITION_PLAN,
            "title": "Nutrition Plan Generated",
            "message": f"A new nutrition recommendation is available for {display_name}.",
            "priority": Priority.MEDIUM,
            "action_url": "/nutrition-planner"
        })
    except Exception as err:
        logger.error(f"Error generating nutrition plan notification: {err}")


def process_growth_alert_event(
    db: Session,
    case_id: str,
    growth_status: str,
    child_name: str | None = None,
    user_id: int | None = None
):
    """
    Triggers alert when longitudinal growth monitoring shows deterioration.
    """
    try:
        status_lower = growth_status.lower()
        if "deteriorat" in status_lower or "concerning" in status_lower or "failing" in status_lower:
            if not has_recent_duplicate_notification(db, NotificationType.GROWTH_ALERT, user_id=user_id, case_id=case_id, time_window_minutes=30):
                display_name = child_name or f"Child #{case_id[:8]}"
                create_notification(db, {
                    "user_id": user_id,
                    "case_id": case_id,
                    "type": NotificationType.GROWTH_ALERT,
                    "title": "Growth Monitoring Alert",
                    "message": f"{display_name} shows a concerning change in growth measurements.",
                    "priority": Priority.HIGH,
                    "action_url": "/growth-monitoring"
                })
    except Exception as err:
        logger.error(f"Error generating growth alert notification: {err}")


def process_followup_event(
    db: Session,
    case_id: str,
    followup_date_str: str,
    status: str = "Scheduled",
    child_name: str | None = None,
    user_id: int | None = None
):
    """
    Triggers follow-up notifications (due today or overdue).
    """
    try:
        display_name = child_name or f"Child #{case_id[:8]}"
        n_type = NotificationType.FOLLOWUP_OVERDUE if status.lower() == "overdue" else NotificationType.FOLLOWUP_DUE

        if has_recent_duplicate_notification(db, n_type, user_id=user_id, case_id=case_id, time_window_minutes=120):
            return

        if status.lower() == "overdue":
            create_notification(db, {
                "user_id": user_id,
                "case_id": case_id,
                "type": NotificationType.FOLLOWUP_OVERDUE,
                "title": "Follow-up Overdue",
                "message": f"{display_name} has missed the scheduled follow-up.",
                "priority": Priority.HIGH,
                "action_url": "/growth-monitoring"
            })
        else:
            create_notification(db, {
                "user_id": user_id,
                "case_id": case_id,
                "type": NotificationType.FOLLOWUP_DUE,
                "title": "Follow-up Due",
                "message": f"{display_name} is scheduled for follow-up today.",
                "priority": Priority.MEDIUM,
                "action_url": "/growth-monitoring"
            })
    except Exception as err:
        logger.error(f"Error generating follow-up notification: {err}")


def process_area_risk_event(
    db: Session,
    ward_name: str,
    risk_category: str,
    user_id: int | None = None
):
    """
    Triggers notification when high/severe malnutrition risk is detected in an area/ward.
    """
    try:
        risk_lower = risk_category.lower()
        if "high" in risk_lower or "severe" in risk_lower:
            if not has_recent_duplicate_notification(db, NotificationType.AREA_RISK_ALERT, user_id=user_id, case_id=ward_name, time_window_minutes=180):
                create_notification(db, {
                    "user_id": user_id,
                    "type": NotificationType.AREA_RISK_ALERT,
                    "title": "High-Risk Area Detected",
                    "message": f"An increase in malnutrition risk has been detected in {ward_name}.",
                    "priority": Priority.HIGH,
                    "action_url": "/risk-map"
                })
    except Exception as err:
        logger.error(f"Error generating area risk notification: {err}")

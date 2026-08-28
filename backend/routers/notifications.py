from fastapi import APIRouter, Depends, HTTPException, Header, Query
from sqlalchemy.orm import Session
from jose import jwt, JWTError
import logging

from database.connection import get_db
from database.crud import (
    get_user_notifications,
    get_unread_notification_count,
    mark_notification_as_read,
    mark_all_notifications_as_read,
    delete_notification
)
from database.models import User
from security import SECRET_KEY, ALGORITHM

router = APIRouter()
logger = logging.getLogger("nutrimap.notifications_router")


def get_current_user_from_header(
    authorization: str | None = Header(None),
    db: Session = Depends(get_db)
) -> User | None:
    """
    Decodes JWT access token from Authorization header if present.
    Returns authenticated User or None if token is omitted/invalid.
    """
    if not authorization:
        return None

    try:
        parts = authorization.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            return None

        token = parts[1]
        if not token or token in ("null", "undefined", "none") or len(token.split(".")) != 3:
            return None

        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        email = payload.get("email")

        if user_id is not None:
            user = db.query(User).filter(User.id == user_id).first()
            if user:
                return user

        if email:
            user = db.query(User).filter(User.email == str(email).lower()).first()
            if user:
                return user

    except (JWTError, ValueError) as err:
        logger.debug(f"Invalid Authorization token format: {err}")

    return None


@router.get(
    "/notifications",
    tags=["Notifications"]
)
def fetch_notifications(
    unread_only: bool = Query(False, description="Filter for unread notifications only"),
    priority: str | None = Query(None, description="Filter by priority (critical, high, medium, info)"),
    type: str | None = Query(None, description="Filter by notification type"),
    limit: int = Query(50, ge=1, le=200),
    offset: int = Query(0, ge=0),
    current_user: User | None = Depends(get_current_user_from_header),
    db: Session = Depends(get_db)
):
    """
    Retrieve ASHA worker notifications.
    Strictly isolated to current logged-in ASHA worker and system broadcast notifications.
    """
    user_id = current_user.id if current_user else None

    notifications = get_user_notifications(
        db=db,
        user_id=user_id,
        unread_only=unread_only,
        priority=priority,
        notification_type=type,
        limit=limit,
        offset=offset
    )

    items = []
    for item in notifications:
        items.append({
            "id": item.id,
            "user_id": item.user_id,
            "child_id": item.child_id,
            "case_id": item.case_id,
            "type": item.type,
            "title": item.title,
            "message": item.message,
            "priority": item.priority,
            "is_read": item.is_read,
            "action_url": item.action_url,
            "created_at": item.created_at.isoformat() if item.created_at else None
        })

    return {
        "success": True,
        "count": len(items),
        "notifications": items
    }


@router.get(
    "/notifications/unread-count",
    tags=["Notifications"]
)
def fetch_unread_count(
    current_user: User | None = Depends(get_current_user_from_header),
    db: Session = Depends(get_db)
):
    """
    Retrieve unread notifications count for header badge.
    """
    user_id = current_user.id if current_user else None
    count = get_unread_notification_count(db, user_id=user_id)

    return {
        "success": True,
        "count": count
    }


@router.put(
    "/notifications/{notification_id}/read",
    tags=["Notifications"]
)
def mark_as_read(
    notification_id: int,
    current_user: User | None = Depends(get_current_user_from_header),
    db: Session = Depends(get_db)
):
    """
    Mark a single notification as read.
    """
    user_id = current_user.id if current_user else None
    notification = mark_notification_as_read(db, notification_id=notification_id, user_id=user_id)

    if not notification:
        raise HTTPException(
            status_code=404,
            detail={"success": False, "message": "Notification not found or access denied."}
        )

    return {
        "success": True,
        "message": "Notification marked as read.",
        "notification": {
            "id": notification.id,
            "is_read": notification.is_read
        }
    }


@router.put(
    "/notifications/read-all",
    tags=["Notifications"]
)
def mark_all_read(
    current_user: User | None = Depends(get_current_user_from_header),
    db: Session = Depends(get_db)
):
    """
    Mark all notifications for current user as read.
    """
    user_id = current_user.id if current_user else None
    updated_count = mark_all_notifications_as_read(db, user_id=user_id)

    return {
        "success": True,
        "message": "All notifications marked as read.",
        "count": updated_count
    }


@router.delete(
    "/notifications/{notification_id}",
    tags=["Notifications"]
)
def remove_notification(
    notification_id: int,
    current_user: User | None = Depends(get_current_user_from_header),
    db: Session = Depends(get_db)
):
    """
    Delete a notification.
    """
    user_id = current_user.id if current_user else None
    success = delete_notification(db, notification_id=notification_id, user_id=user_id)

    if not success:
        raise HTTPException(
            status_code=404,
            detail={"success": False, "message": "Notification not found or access denied."}
        )

    return {
        "success": True,
        "message": "Notification deleted successfully."
    }

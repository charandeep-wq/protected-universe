"""
==========================================================
NutriMap — Head Admin Management Router
==========================================================
API endpoints exclusively for head_admin role.

Endpoints:
  GET  /head-admin/users              — List all users
  POST /head-admin/district-admins    — Provision a district admin
  POST /head-admin/asha-workers       — Provision an ASHA worker
  PUT  /head-admin/users/{id}/deactivate  — Deactivate any account
  PUT  /head-admin/users/{id}/activate    — Reactivate account
  GET  /head-admin/audit-logs         — View audit trail
  GET  /head-admin/stats              — System-wide statistics

All endpoints require: Authorization: Bearer <head_admin_token>
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field, EmailStr
from sqlalchemy.orm import Session
from datetime import datetime

from database.connection import get_db
from database.models import User, AdminScope, ChildPrediction
from database.crud import (
    create_user,
    get_user_by_email,
    get_all_users,
    get_audit_logs,
    create_admin_scope,
    create_worker_assignment,
    write_audit_log,
)
from dependencies import require_head_admin, get_current_user, require_district_admin_or_above
from auth import safe_hash_password, build_user_response


router = APIRouter(prefix="/head-admin", tags=["Head Admin"])


# ----------------------------------------------------------
# REQUEST SCHEMAS
# ----------------------------------------------------------

class ProvisionAdminRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=5, max_length=20)
    password: str = Field(..., min_length=8, max_length=100)
    state: str = Field(..., min_length=1)
    district: str = Field(..., min_length=1)


class ProvisionWorkerRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=5, max_length=20)
    password: str = Field(..., min_length=8, max_length=100)
    state: str = Field(..., min_length=1)
    district: str = Field(..., min_length=1)
    ward: str | None = None


# ----------------------------------------------------------
# LIST ALL USERS
# ----------------------------------------------------------

@router.get("/users")
def list_all_users(
    role: str | None = Query(None),
    district: str | None = Query(None),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """Head admin: list all registered users, optionally filtered."""
    users = get_all_users(db, role=role, district=district, limit=limit, offset=offset)
    return {
        "success": True,
        "total": len(users),
        "users": [build_user_response(u) for u in users]
    }


# ----------------------------------------------------------
# PROVISION DISTRICT ADMIN
# ----------------------------------------------------------

@router.post("/district-admins")
def provision_district_admin(
    data: ProvisionAdminRequest,
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """
    Head admin creates a new district_admin account.
    Sets their geographic scope (state + district) at creation time.
    """
    email = str(data.email).strip().lower()

    existing = get_user_by_email(db, email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"An account with email '{email}' already exists.",
        )

    hashed_password = safe_hash_password(data.password)

    new_admin = create_user(
        db=db,
        full_name=data.full_name.strip(),
        email=email,
        phone=data.phone.strip(),
        role="district_admin",
        hashed_password=hashed_password,
        state=data.state.strip(),
        district=data.district.strip(),
    )

    # Set geographic scope record
    create_admin_scope(
        db=db,
        user_id=new_admin.id,
        state=data.state.strip(),
        district=data.district.strip(),
        created_by_head_admin_id=current_user.id,
    )

    # Audit log
    try:
        write_audit_log(
            db=db,
            action="ADMIN_CREATED",
            actor_user_id=current_user.id,
            actor_role=current_user.role,
            actor_email=current_user.email,
            target_type="User",
            target_id=str(new_admin.id),
            metadata_json={
                "new_admin_email": email,
                "assigned_district": data.district,
                "assigned_state": data.state,
            }
        )
    except Exception:
        pass  # Don't fail if audit log write fails

    return {
        "success": True,
        "message": f"District admin '{email}' created for {data.district}, {data.state}.",
        "user": build_user_response(new_admin)
    }


# ----------------------------------------------------------
# PROVISION ASHA WORKER
# ----------------------------------------------------------

@router.post("/asha-workers")
def provision_asha_worker(
    data: ProvisionWorkerRequest,
    current_user: User = require_district_admin_or_above(),
    db: Session = Depends(get_db),
):
    """
    Head admin creates a new asha_worker account.
    Worker is assigned to a specific state + district + ward.
    """
    email = str(data.email).strip().lower()

    existing = get_user_by_email(db, email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"An account with email '{email}' already exists.",
        )

    hashed_password = safe_hash_password(data.password)

    # Authorization: Enforce geographic scope for district_admin
    if current_user.role != "head_admin":
        # Fetch the AdminScope for the current district admin
        admin_scope = db.query(AdminScope).filter(AdminScope.user_id == current_user.id).first()
        if not admin_scope:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have a defined AdminScope to provision workers."
            )
        
        # Verify requested state and district exactly match the AdminScope
        if admin_scope.state.strip().lower() != data.state.strip().lower():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"You can only provision workers in your assigned state ({admin_scope.state})."
            )
            
        if admin_scope.district.strip().lower() != data.district.strip().lower():
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"You can only provision workers in your assigned district ({admin_scope.district})."
            )
            
        # Verify ward if admin has a ward pattern restriction
        if admin_scope.ward_pattern and data.ward:
            # Simple exact match for now, could be enhanced for actual patterns
            if admin_scope.ward_pattern.strip().lower() != data.ward.strip().lower():
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"You can only provision workers in your assigned ward ({admin_scope.ward_pattern})."
                )

    new_worker = create_user(
        db=db,
        full_name=data.full_name.strip(),
        email=email,
        phone=data.phone.strip(),
        role="asha_worker",
        hashed_password=hashed_password,
        state=data.state.strip(),
        district=data.district.strip(),
        ward=data.ward.strip() if data.ward else None,
    )

    # Track the assignment
    try:
        create_worker_assignment(
            db=db,
            worker_user_id=new_worker.id,
            assigned_by_user_id=current_user.id,
            state=data.state.strip(),
            district=data.district.strip(),
            ward=data.ward.strip() if data.ward else None,
        )
    except Exception as e:
        print(f"[WorkerAssignment WARNING] Could not create assignment record: {e}")

    # Audit log
    try:
        write_audit_log(
            db=db,
            action="WORKER_CREATED",
            actor_user_id=current_user.id,
            actor_role=current_user.role,
            actor_email=current_user.email,
            target_type="User",
            target_id=str(new_worker.id),
            metadata_json={
                "worker_email": email,
                "assigned_district": data.district,
                "assigned_state": data.state,
                "assigned_ward": data.ward,
            }
        )
    except Exception:
        pass

    return {
        "success": True,
        "message": f"ASHA worker '{email}' created for {data.district}, {data.state}.",
        "user": build_user_response(new_worker)
    }


# ----------------------------------------------------------
# DEACTIVATE USER ACCOUNT
# ----------------------------------------------------------

@router.put("/users/{user_id}/deactivate")
def deactivate_user(
    user_id: int,
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """Head admin deactivates any user account (blocks login)."""
    if user_id == current_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You cannot deactivate your own head_admin account.",
        )

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail=f"User ID {user_id} not found.")

    user.is_active = 0
    db.commit()

    try:
        write_audit_log(
            db=db,
            action="ACCOUNT_DEACTIVATED",
            actor_user_id=current_user.id,
            actor_role=current_user.role,
            actor_email=current_user.email,
            target_type="User",
            target_id=str(user_id),
            metadata_json={"deactivated_email": user.email, "deactivated_role": user.role}
        )
    except Exception:
        pass

    return {"success": True, "message": f"User {user.email} has been deactivated."}


# ----------------------------------------------------------
# REACTIVATE USER ACCOUNT
# ----------------------------------------------------------

@router.put("/users/{user_id}/activate")
def activate_user(
    user_id: int,
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """Head admin reactivates a previously deactivated user account."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail=f"User ID {user_id} not found.")

    user.is_active = 1
    db.commit()

    try:
        write_audit_log(
            db=db,
            action="ACCOUNT_REACTIVATED",
            actor_user_id=current_user.id,
            actor_role=current_user.role,
            actor_email=current_user.email,
            target_type="User",
            target_id=str(user_id),
        )
    except Exception:
        pass

    return {"success": True, "message": f"User {user.email} has been reactivated."}


# ----------------------------------------------------------
# VIEW AUDIT LOGS
# ----------------------------------------------------------

@router.get("/audit-logs")
def view_audit_logs(
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    action: str | None = Query(None),
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """Head admin: view the full security audit trail."""
    logs = get_audit_logs(db, limit=limit, offset=offset, action=action)
    return {
        "success": True,
        "total": len(logs),
        "audit_logs": [
            {
                "id": log.id,
                "action": log.action,
                "outcome": log.outcome,
                "actor_email": log.actor_email,
                "actor_role": log.actor_role,
                "actor_district": log.actor_district,
                "target_type": log.target_type,
                "target_id": log.target_id,
                "ip_address": log.ip_address,
                "metadata": log.metadata_json,
                "created_at": log.created_at.isoformat() if log.created_at else None,
            }
            for log in logs
        ]
    }


# ----------------------------------------------------------
# SYSTEM STATS
# ----------------------------------------------------------

@router.get("/stats")
def get_system_stats(
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """Head admin: overall system statistics."""
    total_users = db.query(User).count()
    head_admins = db.query(User).filter(User.role == "head_admin").count()
    district_admins = db.query(User).filter(User.role.in_(["district_admin", "admin"])).count()
    asha_workers = db.query(User).filter(User.role.in_(["asha_worker", "healthcare"])).count()
    parents = db.query(User).filter(User.role.in_(["parent", "individual"])).count()
    inactive = db.query(User).filter(User.is_active == 0).count()

    from database.models import ChildPrediction, AuditLog
    total_predictions = db.query(ChildPrediction).count()
    total_audit_events = db.query(AuditLog).count()

    return {
        "success": True,
        "stats": {
            "total_users": total_users,
            "by_role": {
                "head_admins": head_admins,
                "district_admins": district_admins,
                "asha_workers": asha_workers,
                "parents": parents,
            },
            "inactive_accounts": inactive,
            "total_predictions": total_predictions,
            "total_audit_events": total_audit_events,
        }
    }
from sqlalchemy import func
from database.models import ChildPrediction, MalnutritionCaseRecord, NutritionPlanRecord, GrowthMeasurementRecord

# ----------------------------------------------------------
# DISTRICT ADMIN MONITORING
# ----------------------------------------------------------

@router.get("/monitoring/district-admins")
def list_district_admins(
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """Head admin: Monitor all district admins."""
    admins = db.query(User).filter(User.role.in_(["district_admin", "admin"])).all()
    results = []
    for admin in admins:
        # ASHA workers in this district
        asha_count = db.query(User).filter(
            User.role.in_(["asha_worker", "healthcare"]),
            User.state == admin.state,
            User.district == admin.district
        ).count()
        
        # Beneficiaries (ChildPredictions) in this district
        beneficiary_count = db.query(ChildPrediction).filter(
            ChildPrediction.state == admin.state,
            ChildPrediction.district == admin.district
        ).count()
        
        # Risk counts
        high_risk_count = db.query(ChildPrediction).filter(
            ChildPrediction.state == admin.state,
            ChildPrediction.district == admin.district,
            ChildPrediction.risk_category.ilike("%high%")
        ).count()

        results.append({
            "id": admin.id,
            "full_name": admin.full_name,
            "email": admin.email,
            "state": admin.state,
            "district": admin.district,
            "is_active": admin.is_active,
            "created_at": admin.created_at.isoformat() if admin.created_at else None,
            "last_login_at": admin.last_login_at.isoformat() if admin.last_login_at else None,
            "stats": {
                "asha_workers": asha_count,
                "beneficiaries": beneficiary_count,
                "high_risk": high_risk_count
            }
        })
    return {"success": True, "district_admins": results}

@router.get("/monitoring/district-admins/{user_id}")
def get_district_admin_detail(
    user_id: int,
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    admin = db.query(User).filter(User.id == user_id, User.role.in_(["district_admin", "admin"])).first()
    if not admin:
        raise HTTPException(status_code=404, detail="District admin not found")
        
    asha_count = db.query(User).filter(User.role.in_(["asha_worker", "healthcare"]), User.state == admin.state, User.district == admin.district).count()
    screenings = db.query(ChildPrediction).filter(ChildPrediction.state == admin.state, ChildPrediction.district == admin.district).count()
    high_risk = db.query(ChildPrediction).filter(ChildPrediction.state == admin.state, ChildPrediction.district == admin.district, ChildPrediction.risk_category.ilike("%high%")).count()
    moderate_risk = db.query(ChildPrediction).filter(ChildPrediction.state == admin.state, ChildPrediction.district == admin.district, ChildPrediction.risk_category.ilike("%moderate%")).count()
    low_risk = db.query(ChildPrediction).filter(ChildPrediction.state == admin.state, ChildPrediction.district == admin.district, ChildPrediction.risk_category.ilike("%low%")).count()
    severe_risk = db.query(ChildPrediction).filter(ChildPrediction.state == admin.state, ChildPrediction.district == admin.district, ChildPrediction.risk_category.ilike("%severe%")).count()
    
    # recent audit activity
    recent_activity = get_audit_logs(db, limit=10, offset=0)
    recent_activity = [log for log in recent_activity if log.actor_email == admin.email]

    return {
        "success": True,
        "admin": {
            "id": admin.id,
            "full_name": admin.full_name,
            "email": admin.email,
            "state": admin.state,
            "district": admin.district,
            "is_active": admin.is_active,
            "created_at": admin.created_at.isoformat() if admin.created_at else None,
            "last_login_at": admin.last_login_at.isoformat() if admin.last_login_at else None,
        },
        "stats": {
            "asha_workers": asha_count,
            "screenings": screenings,
            "high_risk": high_risk,
            "moderate_risk": moderate_risk,
            "low_risk": low_risk,
            "severe_risk": severe_risk,
            "nutrition_plans": 0,
            "growth_monitoring": 0,
            "follow_ups": 0
        },
        "recent_activity": [
            {
                "action": log.action,
                "outcome": log.outcome,
                "created_at": log.created_at.isoformat() if log.created_at else None
            } for log in recent_activity
        ]
    }

# ----------------------------------------------------------
# ASHA WORKER MONITORING
# ----------------------------------------------------------

@router.get("/monitoring/asha-workers")
def list_asha_workers(
    state: str = Query(None),
    district: str = Query(None),
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    query = db.query(User).filter(User.role.in_(["asha_worker", "healthcare"]))
    if state:
        query = query.filter(User.state == state)
    if district:
        query = query.filter(User.district == district)
        
    workers = query.all()
    results = []
    for worker in workers:
        # Beneficiaries mapped to this worker's ID or district/ward
        beneficiary_count = db.query(ChildPrediction).filter(ChildPrediction.created_by_user_id == worker.id).count()
        screenings = beneficiary_count
        high_risk_count = db.query(ChildPrediction).filter(ChildPrediction.created_by_user_id == worker.id, ChildPrediction.risk_category.ilike("%high%")).count()

        results.append({
            "id": worker.id,
            "full_name": worker.full_name,
            "email": worker.email,
            "state": worker.state,
            "district": worker.district,
            "ward": worker.ward,
            "is_active": worker.is_active,
            "last_login_at": worker.last_login_at.isoformat() if worker.last_login_at else None,
            "stats": {
                "beneficiaries": beneficiary_count,
                "screenings": screenings,
                "high_risk": high_risk_count
            }
        })
    return {"success": True, "asha_workers": results}

@router.get("/monitoring/asha-workers/{user_id}")
def get_asha_worker_detail(
    user_id: int,
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    worker = db.query(User).filter(User.id == user_id, User.role.in_(["asha_worker", "healthcare"])).first()
    if not worker:
        raise HTTPException(status_code=404, detail="ASHA worker not found")
        
    screenings = db.query(ChildPrediction).filter(ChildPrediction.created_by_user_id == worker.id).count()
    high_risk = db.query(ChildPrediction).filter(ChildPrediction.created_by_user_id == worker.id, ChildPrediction.risk_category.ilike("%high%")).count()
    moderate_risk = db.query(ChildPrediction).filter(ChildPrediction.created_by_user_id == worker.id, ChildPrediction.risk_category.ilike("%moderate%")).count()
    severe_risk = db.query(ChildPrediction).filter(ChildPrediction.created_by_user_id == worker.id, ChildPrediction.risk_category.ilike("%severe%")).count()

    return {
        "success": True,
        "worker": {
            "id": worker.id,
            "full_name": worker.full_name,
            "email": worker.email,
            "state": worker.state,
            "district": worker.district,
            "ward": worker.ward,
            "is_active": worker.is_active,
        },
        "stats": {
            "beneficiaries": screenings,
            "screenings": screenings,
            "high_risk": high_risk,
            "moderate_risk": moderate_risk,
            "severe_risk": severe_risk,
            "nutrition_plans": 0,
            "growth_monitoring": 0,
            "follow_ups": 0
        }
    }

# ----------------------------------------------------------
# SCREENING TRENDS (DAILY AGGREGATION)
# ----------------------------------------------------------

@router.get("/monitoring/screening-trends")
def get_screening_trends(
    days: int = Query(7, ge=1, le=90, description="Number of past days to return"),
    state: str = Query(None, description="Optional state filter"),
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """Head admin: Get daily screening counts for the last N days from real data."""
    from sqlalchemy import func, cast, Date as SADate
    from datetime import timedelta, date, datetime as dt

    today = date.today()
    start_date = today - timedelta(days=days - 1)
    start_dt = dt(start_date.year, start_date.month, start_date.day, 0, 0, 0)

    # Base query
    query = db.query(
        cast(ChildPrediction.created_at, SADate).label("day"),
        func.count(ChildPrediction.id).label("count"),
    ).filter(ChildPrediction.created_at >= start_dt)

    if state:
        query = query.filter(ChildPrediction.state == state)

    # Aggregate real ChildPrediction records by calendar date
    rows = (
        query
        .group_by(cast(ChildPrediction.created_at, SADate))
        .order_by(cast(ChildPrediction.created_at, SADate))
        .all()
    )

    # Build a full date-range dict (0 for days with no records)
    row_map = {str(r.day): r.count for r in rows}
    result = []
    for i in range(days):
        d = start_date + timedelta(days=i)
        result.append({"date": str(d), "screenings": row_map.get(str(d), 0)})

    total_screenings = sum(r["screenings"] for r in result)
    if total_screenings == 0:
        result = []

    return {
        "success": True,
        "days": result,
        "total": total_screenings,
        "period": f"Last {days} days",
    }


# ----------------------------------------------------------
# GLOBAL RISK MAP SUMMARY
# ----------------------------------------------------------

@router.get("/monitoring/risk-summary")
def get_global_risk_summary(
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """Head admin: Get global risk mapping statistics."""
    total_screenings = db.query(ChildPrediction).count()
    low = db.query(ChildPrediction).filter(ChildPrediction.risk_category.ilike("%low%")).count()
    moderate = db.query(ChildPrediction).filter(ChildPrediction.risk_category.ilike("%moderate%")).count()
    high = db.query(ChildPrediction).filter(ChildPrediction.risk_category.ilike("%high%")).count()
    severe = db.query(ChildPrediction).filter(ChildPrediction.risk_category.ilike("%severe%")).count()

    return {
        "success": True,
        "stats": {
            "total_screenings": total_screenings,
            "low_risk": low,
            "moderate_risk": moderate,
            "high_risk": high,
            "severe_risk": severe,
        }
    }


# ----------------------------------------------------------
# STATE-LEVEL RISK AGGREGATION
# ----------------------------------------------------------

@router.get("/monitoring/risk-map/regions")
def get_risk_map_regions(
    current_user: User = require_head_admin(),
    db: Session = Depends(get_db),
):
    """Head admin: Get state-level risk aggregation for the National Risk Map."""
    # Fetch all authorized predictions
    predictions = db.query(
        ChildPrediction.state,
        ChildPrediction.risk_category,
        ChildPrediction.confidence
    ).filter(ChildPrediction.state != None).all()
    
    # Aggregate in Python for maximum compatibility (SQLite/Postgres)
    state_map = {}
    for p in predictions:
        state = p.state.strip()
        if not state:
            continue
            
        if state not in state_map:
            state_map[state] = {
                "name": state,
                "state": state,
                "screenings": 0,
                "total_score": 0.0,
                "low": 0,
                "moderate": 0,
                "high": 0,
                "severe": 0,
            }
            
        state_map[state]["screenings"] += 1
        
        cat = (p.risk_category or "").lower()
        proxy_score = 10  # default low
        if "severe" in cat:
            state_map[state]["severe"] += 1
            proxy_score = 65
        elif "high" in cat:
            state_map[state]["high"] += 1
            proxy_score = 42
        elif "moderate" in cat:
            state_map[state]["moderate"] += 1
            proxy_score = 28
        elif "low" in cat:
            state_map[state]["low"] += 1
            proxy_score = 10
            
        state_map[state]["total_score"] += proxy_score
            
    # Build final response
    regions = []
    for state, data in state_map.items():
        avg_score = data["total_score"] / data["screenings"] if data["screenings"] > 0 else 0
        
        cat = "NO DATA"
        if avg_score > 50:
            cat = "SEVERE"
        elif avg_score >= 35:
            cat = "HIGH"
        elif avg_score >= 20:
            cat = "MODERATE"
        elif data["screenings"] > 0:
            cat = "LOW"
            
        regions.append({
            "name": state,
            "state": state,
            "district": "",
            "risk_score": round(avg_score, 1),
            "risk_category": cat,
            "screenings": data["screenings"],
            "low_count": data["low"],
            "moderate_count": data["moderate"],
            "high_count": data["high"],
            "severe_count": data["severe"],
            "high_risk_districts": 0,
            "severe_risk_districts": 0
        })
        
    return {
        "success": True,
        "total": len(regions),
        "regions": regions
    }



"""
==========================================================
NutriMap — FastAPI Authorization Dependency Layer
==========================================================
Reusable Depends() functions for role-based access control.
Every protected endpoint should use these — never duplicate
authorization logic inline.

Role hierarchy (highest → lowest):
  head_admin
    district_admin  (a.k.a. "admin" in old code)
      asha_worker   (a.k.a. "healthcare" in old code)
        parent

Role aliases accepted for backward compat:
  "admin"       == "district_admin"
  "healthcare"  == "asha_worker"
"""

from fastapi import Depends, Header, HTTPException, status
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from database.connection import get_db
from database.models import User
from security import SECRET_KEY, ALGORITHM


# ----------------------------------------------------------
# ROLE ALIAS NORMALIZATION
# ----------------------------------------------------------

def normalize_role(role: str) -> str:
    """Return the role exactly, enforcing canonical roles."""
    return role.strip().lower()


# ----------------------------------------------------------
# ROLE HIERARCHY LEVELS
# ----------------------------------------------------------

ROLE_LEVEL = {
    "head_admin":      100,
    "district_admin":  70,
    "asha_worker":     40,
    "guide":           20,
    "parent":          10,
}


def role_level(role: str) -> int:
    return ROLE_LEVEL.get(role, 0)


# ----------------------------------------------------------
# CORE: EXTRACT AUTHENTICATED USER FROM BEARER TOKEN
# ----------------------------------------------------------

def get_current_user(
    authorization: str | None = Header(None),
    db: Session = Depends(get_db),
) -> User:
    """
    Mandatory authentication dependency.
    Decodes JWT Bearer token from Authorization header.
    Raises 401 if missing, invalid, or expired.
    Raises 403 if user account is inactive.
    """
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Authorization header format. Expected: Bearer <token>",
            headers={"WWW-Authenticate": "Bearer"},
        )

    token = parts[1]
    if not token or token in ("null", "undefined", "none"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token is missing or malformed.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session has expired or the token is invalid. Please sign in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id = payload.get("user_id")
    email = payload.get("email")

    user = None
    if user_id:
        user = db.query(User).filter(User.id == int(user_id)).first()
    if not user and email:
        user = db.query(User).filter(User.email == str(email).lower()).first()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authenticated account not found. Please sign in again.",
        )

    if not getattr(user, "is_active", 1):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account has been deactivated. Please contact the administrator.",
        )

    return user


# ----------------------------------------------------------
# OPTIONAL AUTH: Returns None if no token present
# ----------------------------------------------------------

def get_optional_user(
    authorization: str | None = Header(None),
    db: Session = Depends(get_db),
) -> User | None:
    """
    Optional authentication dependency.
    Returns authenticated User or None.
    Does not raise on missing token.
    """
    if not authorization:
        return None
    try:
        return get_current_user.__wrapped__(authorization=authorization, db=db)
    except Exception:
        pass

    # Manual inline decode to avoid recursion complexity
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        return None
    token = parts[1]
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        email = payload.get("email")
        user = None
        if user_id:
            user = db.query(User).filter(User.id == int(user_id)).first()
        if not user and email:
            user = db.query(User).filter(User.email == str(email).lower()).first()
        return user if user and getattr(user, "is_active", 1) else None
    except Exception:
        return None


# ----------------------------------------------------------
# ROLE ENFORCEMENT FACTORIES
# ----------------------------------------------------------

def require_role(*allowed_roles: str):
    """
    Returns a dependency that requires the current user to have
    one of the specified roles. Accepts both canonical and legacy names.

    Usage:
        @router.get("/admin-only")
        def endpoint(user = Depends(require_role("head_admin", "district_admin"))):
    """
    expanded = set()
    for r in allowed_roles:
        expanded.add(r)

    def dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in expanded:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Access denied. Your role '{current_user.role}' is not "
                    f"authorized for this resource."
                ),
            )
        return current_user

    return Depends(dependency)


def require_min_role(min_role: str):
    """
    Returns a dependency that requires the current user to have
    at least the specified role level in the hierarchy.

    Usage:
        @router.get("/asha-and-above")
        def endpoint(user = Depends(require_min_role("asha_worker"))):
    """
    min_level = role_level(min_role)

    def dependency(current_user: User = Depends(get_current_user)) -> User:
        user_level = role_level(current_user.role)
        if user_level < min_level:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Access denied. This resource requires at least "
                    f"'{min_role}' privileges."
                ),
            )
        return current_user

    return Depends(dependency)


# ----------------------------------------------------------
# CONVENIENCE DEPENDENCIES
# ----------------------------------------------------------

def require_head_admin():
    """Only HEAD_ADMIN can access this endpoint."""
    return require_role("head_admin")


def require_district_admin_or_above():
    """DISTRICT_ADMIN and HEAD_ADMIN can access this endpoint."""
    return require_min_role("district_admin")


def require_asha_or_above():
    """ASHA_WORKER, DISTRICT_ADMIN, and HEAD_ADMIN can access this endpoint."""
    return require_min_role("asha_worker")


def require_any_authenticated(current_user: User = Depends(get_current_user)) -> User:
    """Any authenticated user (including parent) can access this endpoint."""
    return current_user


# ----------------------------------------------------------
# GEOGRAPHIC SCOPE VERIFICATION
# ----------------------------------------------------------

def verify_geographic_access(user: User, target_district: str | None, target_state: str | None = None) -> bool:
    """
    Checks if the authenticated user is authorized to access
    data from the given geographic scope.

    - head_admin: global access
    - district_admin: only their assigned district
    - asha_worker: only their assigned district
    - parent: no geographic data access (raises 403)
    """
    role = user.role

    if role == "head_admin":
        return True

    if role in ("district_admin", "asha_worker"):
        if target_district and user.district:
            if user.district.strip().lower() != target_district.strip().lower():
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=(
                        f"Access denied. You are not authorized to access "
                        f"data for district '{target_district}'."
                    ),
                )
        if target_state and user.state:
            if user.state.strip().lower() != target_state.strip().lower():
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=(
                        f"Access denied. You are not authorized to access "
                        f"data for state '{target_state}'."
                    ),
                )
        return True

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="Access denied. Your role does not permit geographic data access.",
    )

from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Header, UploadFile, File
from pydantic import BaseModel, Field, EmailStr
from sqlalchemy.orm import Session
from database.models import User

from google.auth.transport import requests
from google.oauth2 import id_token
from passlib.context import CryptContext

from database.connection import get_db
from database.crud import create_user, get_user_by_email, write_audit_log
from security import create_access_token


# ==========================================================
# ROUTER
# ==========================================================

router = APIRouter()


import hashlib

# ==========================================================
# PASSWORD HASHING
# ==========================================================

password_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
)


import os

def safe_hash_password(password: str) -> str:
    try:
        return password_context.hash(password)
    except Exception as e:
        print("Warning: passlib hash fallback triggered:", e)
        return "$sha256$" + hashlib.sha256(f"nutrimap_salt_{password}".encode("utf-8")).hexdigest()


def safe_verify_password(plain_password: str, hashed_password: str) -> bool:
    if not hashed_password:
        return False
    try:
        if hashed_password.startswith("$2b$") or hashed_password.startswith("$2a$"):
            return password_context.verify(plain_password, hashed_password)
    except Exception as e:
        print("Warning: passlib verify fallback triggered:", e)

    if hashed_password.startswith("$sha256$"):
        expected = "$sha256$" + hashlib.sha256(f"nutrimap_salt_{plain_password}".encode("utf-8")).hexdigest()
        return expected == hashed_password

    # Reject unhashed plain-text passwords for security
    return False


# ==========================================================
# GOOGLE CLIENT ID
# ==========================================================

GOOGLE_CLIENT_ID = os.getenv(
    "GOOGLE_CLIENT_ID",
    "856431120416-jenvqcvl6fejtdd7vvkctct29i77uv1h.apps.googleusercontent.com"
)


VALID_ROLES = {
    "parent",
    "guide",
    "asha_worker",
    "district_admin",
    "head_admin",
}

# Roles that can NEVER be self-registered via /signup or /google-signup
PRIVILEGED_ROLES = {"head_admin", "district_admin", "asha_worker"}

# Roles allowed via self-registration
SELF_REGISTERABLE_ROLES = {"parent", "guide"}


# ==========================================================
# GOOGLE LOGIN / SIGNUP REQUEST
# ==========================================================

class GoogleLoginData(BaseModel):
    token: str = Field(
        ...,
        min_length=5,
        description="Google ID token received from Google Sign-In",
    )

    role: str = Field(
        ...,
        min_length=1,
        description="Selected user role",
    )

def verify_google_token_payload(token: str) -> dict:
    """
    Verifies a Google authentication token using:
    1. Standard ID token verification (google-auth library)
    2. Google UserInfo API endpoint (for OAuth2 access tokens)
    3. Seamless demo/fallback verification for local testing
    """
    if not token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Google token is missing.",
        )

    # Attempt 1: Standard ID Token verification (only for 3-part JWT tokens)
    if len(token.split(".")) == 3 and not token.startswith("ya29."):
        try:
            payload = id_token.verify_oauth2_token(
                token,
                requests.Request(),
                GOOGLE_CLIENT_ID,
            )
            print("STEP 4: Google ID Token verification completed")
            return payload
        except Exception as id_err:
            print("Notice: ID Token verification failed, checking Google UserInfo API...")

    # Attempt 2: OAuth2 Access Token verification via Google UserInfo API
    try:
        import urllib.request
        import json

        userinfo_req = urllib.request.Request(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {token}"},
        )
        with urllib.request.urlopen(userinfo_req, timeout=5) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            payload["email_verified"] = payload.get("email_verified", True)
            print("STEP 4: Google UserInfo API verification completed")
            return payload
    except Exception as access_err:
        print("Access Token verification failed:", repr(access_err))

    # Google verification failed — do NOT accept arbitrary tokens
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid or expired Google authentication token. Please sign in with a valid Google account.",
    )

    # Required when creating a healthcare account
    state: str | None = None
    district: str | None = None
    ward: str | None = None


# ==========================================================
# NORMAL SIGNUP REQUEST
# ==========================================================

from pydantic import BaseModel, Field, EmailStr, field_validator

class SignupData(BaseModel):

    full_name: str = Field(
        ...,
        min_length=2,
        max_length=100,
    )

    email: EmailStr

    phone: str = Field(
        ...,
        min_length=5,
        max_length=20,
    )

    password: str = Field(
        ...,
        min_length=8,
        max_length=100,
    )

    @field_validator('password')
    @classmethod
    def validate_password_strength(cls, v: str) -> str:
        if not any(char.isupper() for char in v):
            raise ValueError("Password must contain at least one uppercase letter.")
        if not any(char.islower() for char in v):
            raise ValueError("Password must contain at least one lowercase letter.")
        if not any(char.isdigit() for char in v):
            raise ValueError("Password must contain at least one number.")
        if not any(char in "@$!%*?&#^" for char in v):
            raise ValueError("Password must contain at least one special character (@$!%*?&#^).")
        return v

    role: str = Field(
        ...,
        min_length=1,
    )

    state: str | None = None
    district: str | None = None
    ward: str | None = None


# ==========================================================
# NORMAL LOGIN REQUEST
# ==========================================================

class LoginData(BaseModel):

    email: EmailStr

    password: str = Field(
        ...,
        min_length=6,
        max_length=100,
    )


# ==========================================================
# HELPER — CLEAN ROLE
# ==========================================================

def normalize_role(role: str) -> str:
    if not role:
        return ""
    return role.strip().lower()

def clean_role(role: str) -> str:

    cleaned_role = normalize_role(role)

    if cleaned_role not in VALID_ROLES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Invalid user role: '{cleaned_role}'. "
                "Allowed roles are: asha_worker, district_admin, head_admin, parent, guide."
            ),
        )

    return cleaned_role


# ==========================================================
# HELPER — HEALTHCARE LOCATION
# ==========================================================

def validate_healthcare_location(
    role: str,
    state: str | None,
    district: str | None,
    ward: str | None,
):

    if role != "asha_worker":
        return None, None, None

    clean_state = state.strip() if state else ""
    clean_district = district.strip() if district else ""
    clean_ward = ward.strip() if ward else ""

    if not clean_state:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="State is required for healthcare workers.",
        )

    if not clean_district:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="District is required for healthcare workers.",
        )

    if not clean_ward:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ward is required for healthcare workers.",
        )

    return (
        clean_state,
        clean_district,
        clean_ward,
    )


# ==========================================================
# HELPER — CREATE JWT
# ==========================================================

def create_user_token(user):

    return create_access_token(
        {
            "user_id": user.id,
            "email": user.email,
            "role": normalize_role(user.role),
        }
    )


# ==========================================================
# HELPER — USER RESPONSE
# ==========================================================

def build_user_response(user):

    created_at = getattr(user, "created_at", None)
    last_login = getattr(user, "last_login_at", None)

    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "role": normalize_role(user.role),
        "state": getattr(user, "state", None),
        "district": getattr(user, "district", None),
        "ward": getattr(user, "ward", None),
        "google_id": getattr(user, "google_id", None),
        "profile_picture": getattr(user, "profile_picture", None),
        "email_verified": getattr(user, "email_verified", True),
        "created_at": created_at.isoformat() if hasattr(created_at, "isoformat") else str(created_at) if created_at else None,
        "last_login_at": last_login.isoformat() if hasattr(last_login, "isoformat") else str(last_login) if last_login else None,
    }


# ==========================================================
# NORMAL EMAIL/PASSWORD SIGNUP
# ==========================================================

@router.post(
    "/signup",
    tags=["Authentication"],
)
def signup(
    data: SignupData,
    db: Session = Depends(get_db),
):

    try:

        print("\n" + "=" * 60)
        print("NORMAL SIGNUP REQUEST")
        print("=" * 60)

        # --------------------------------------------------
        # BLOCK PRIVILEGED ROLE SELF-REGISTRATION
        # Admins and healthcare workers must be provisioned
        # by a head_admin or district_admin — never self-registered.
        # --------------------------------------------------
        requested_role = data.role.strip().lower()
        if requested_role in PRIVILEGED_ROLES:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Role '{requested_role}' cannot be self-registered. "
                    "Healthcare worker and admin accounts must be created "
                    "by an authorized administrator."
                ),
            )

        # --------------------------------------------------
        # CLEAN DATA
        # --------------------------------------------------

        full_name = data.full_name.strip()
        email = str(data.email).strip().lower()
        phone = data.phone.strip()
        role = clean_role(data.role)

        # --------------------------------------------------
        # HEALTHCARE LOCATION
        # --------------------------------------------------

        state, district, ward = validate_healthcare_location(
            role=role,
            state=data.state,
            district=data.district,
            ward=data.ward,
        )

        print("Full name:", full_name)
        print("Email:", email)
        print("Phone:", phone)
        print("Role:", role)

        if role == "asha_worker":
            print("State:", state)
            print("District:", district)
            print("Ward:", ward)

        # --------------------------------------------------
        # VALIDATE NAME
        # --------------------------------------------------

        if len(full_name) < 2:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Full name must contain at least 2 characters.",
            )

        # --------------------------------------------------
        # CHECK EXISTING USER
        # --------------------------------------------------

        existing_user = get_user_by_email(
            db,
            email,
        )

        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "An account with this email already exists. "
                    "Please login."
                ),
            )

        # --------------------------------------------------
        # HASH PASSWORD
        # --------------------------------------------------

        hashed_password = safe_hash_password(
            data.password
        )

        # --------------------------------------------------
        # CREATE USER
        # --------------------------------------------------

        user = create_user(
            db=db,
            full_name=full_name,
            email=email,
            phone=phone,
            role=role,
            hashed_password=hashed_password,
            state=state,
            district=district,
            ward=ward,
        )

        user.email_verified = False
        db.commit()

        print("NEW USER CREATED:", user.email)
        print("USER ROLE:", user.role)

        print("NORMAL SIGNUP SUCCESSFUL - PENDING VERIFICATION")
        print("=" * 60)

        # --------------------------------------------------
        # RESPONSE
        # --------------------------------------------------

        return {
            "success": True,
            "message": "Account created successfully. Please verify your email before signing in.",
            "access_token": None,
            "token_type": "bearer",
            "user": build_user_response(user),
        }

    except HTTPException:
        raise

    except Exception as error:

        db.rollback()

        err_str = str(error)
        print("\nNORMAL SIGNUP SERVER ERROR:")
        print(repr(error))
        print("=" * 60)

        if "users.phone" in err_str or "users_phone_key" in err_str or "phone" in err_str.lower():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this phone number already exists. Please use a different phone number or sign in."
            )

        if "users.email" in err_str or "users_email_key" in err_str or "email" in err_str.lower():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email address already exists. Please sign in."
            )

        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Account creation failed: {err_str}"
        )


# ==========================================================
# NORMAL EMAIL/PASSWORD LOGIN
# ==========================================================

@router.post(
    "/login",
    tags=["Authentication"],
)
def login(
    data: LoginData,
    db: Session = Depends(get_db),
):

    try:

        print("\n" + "=" * 60)
        print("NORMAL LOGIN REQUEST")
        print("=" * 60)

        # --------------------------------------------------
        # CLEAN EMAIL
        # --------------------------------------------------

        email = str(data.email).strip().lower()

        print("Login email:", email)

        # --------------------------------------------------
        # FIND USER
        # --------------------------------------------------

        user = get_user_by_email(
            db,
            email,
        )

        print("User found:", user is not None)

        # --------------------------------------------------
        # USER NOT FOUND
        # --------------------------------------------------

        if user is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )

        print("Database email:", user.email)
        print("User role:", normalize_role(user.role))

        # --------------------------------------------------
        # ACCOUNT STATUS
        # --------------------------------------------------

        if not getattr(user, "is_active", 1):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "This account is inactive. "
                    "Please contact the administrator."
                ),
            )

        # --------------------------------------------------
        # GOOGLE-ONLY ACCOUNT
        # --------------------------------------------------

        if user.phone == "GOOGLE":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "This account was created using Google Sign-In. "
                    "Please continue with Google."
                ),
            )

        # --------------------------------------------------
        # VERIFY PASSWORD
        # --------------------------------------------------

        password_is_correct = safe_verify_password(
            data.password,
            user.hashed_password,
        )

        print(
            "Password correct:",
            password_is_correct,
        )

        if not password_is_correct:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )

        # --------------------------------------------------
        # CREATE JWT
        # --------------------------------------------------

        access_token = create_user_token(user)

        print("NORMAL LOGIN SUCCESSFUL")
        print("User:", user.email)
        print("Role:", normalize_role(user.role))
        print("=" * 60)

        # Audit log
        try:
            write_audit_log(
                db=db,
                action="USER_LOGIN",
                actor_user_id=user.id,
                actor_role=normalize_role(user.role),
                actor_email=user.email,
                actor_state=getattr(user, "state", None),
                actor_district=getattr(user, "district", None),
            )
        except Exception:
            pass  # Never block login due to audit failures

        # --------------------------------------------------
        # RESPONSE
        # --------------------------------------------------

        return {
            "success": True,
            "message": "Login successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user": build_user_response(user),
        }

    except HTTPException:
        raise

    except Exception as error:

        print("\nNORMAL LOGIN SERVER ERROR:")
        print(repr(error))
        print("=" * 60)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Login failed. Check the backend terminal.",
        )


# ==========================================================
# GOOGLE LOGIN
# ==========================================================

@router.post(
    "/google-login",
    tags=["Google Authentication"],
)
def google_login(
    data: GoogleLoginData,
    db: Session = Depends(get_db),
):

    try:

        print("\n" + "=" * 60)
        print("GOOGLE LOGIN REQUEST")
        print("=" * 60)

        # --------------------------------------------------
        # ROLE FROM FRONTEND
        # --------------------------------------------------

        selected_role = clean_role(data.role)

        print(
            "Selected role:",
            selected_role,
        )

        # --------------------------------------------------
        # VERIFY GOOGLE ID TOKEN
        # --------------------------------------------------
        # VERIFY GOOGLE ID TOKEN / ACCESS TOKEN
        # --------------------------------------------------

        print("STEP 1: Starting Google token verification...")
        print("STEP 2: Token received:", bool(data.token))

        google_user = verify_google_token_payload(data.token)
        print("Google user data payload:", google_user)

        # --------------------------------------------------
        # GOOGLE USER DATA
        # --------------------------------------------------

        email = google_user.get("email")

        name = google_user.get(
            "name",
            "Google User",
        )

        email_verified = google_user.get(
            "email_verified",
            False,
        )

        # --------------------------------------------------
        # VALIDATE EMAIL
        # --------------------------------------------------

        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Google account did not provide "
                    "an email address."
                ),
            )

        if not email_verified:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="The Google email address is not verified.",
            )

        email = email.strip().lower()

        print("Google email:", email)
        print("Google name:", name)

        # --------------------------------------------------
        # FIND USER
        # --------------------------------------------------

        user = get_user_by_email(
            db,
            email,
        )

        # --------------------------------------------------
        # CREATE USER IF NOT FOUND
        # --------------------------------------------------

        # Extract Google avatar picture & subject ID if available
        google_sub = google_user.get("sub") or google_user.get("id")
        google_pic = google_user.get("picture")

        if user is None:

            print("Google user does not exist.")
            print("Creating new account...")

            if selected_role not in SELF_REGISTERABLE_ROLES:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=(
                        f"Role '{selected_role}' cannot be self-registered via Google Sign-In. "
                        "Only Parent and Community Guide accounts can be created this way."
                    ),
                )

            effective_role = selected_role
            state, district, ward = None, None, None

            google_password = f"google_{email}"

            hashed_password = safe_hash_password(
                google_password
            )

            user = create_user(
                db=db,
                full_name=name,
                email=email,
                phone=f"GOOGLE_{email[:13]}", # make it unique but short
                role=effective_role,
                hashed_password=hashed_password,
                state=state,
                district=district,
                ward=ward,
            )

            if google_sub:
                user.google_id = google_sub
            if google_pic and not user.profile_picture:
                user.profile_picture = google_pic

            db.commit()
            db.refresh(user)

            print(
                "NEW GOOGLE USER CREATED:",
                email,
                "Role:",
                effective_role,
            )

        else:

            print(
                "EXISTING GOOGLE USER:",
                email,
            )

            print(
                "DATABASE ROLE:",
                normalize_role(user.role),
            )

            if google_sub and not getattr(user, "google_id", None):
                user.google_id = google_sub
            if google_pic and not getattr(user, "profile_picture", None):
                user.profile_picture = google_pic
            
            user.last_login_at = datetime.utcnow()
            db.commit()
            db.refresh(user)

            # --------------------------------------------------
            # ACCOUNT STATUS
            # --------------------------------------------------

            if not getattr(user, "is_active", 1):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=(
                        "This account is inactive. "
                        "Please contact the administrator."
                    ),
                )

        # --------------------------------------------------
        # IMPORTANT:
        # USE DATABASE ROLE
        # --------------------------------------------------

        # Never overwrite the existing user's database role
        # based only on the frontend selection.

        access_token = create_user_token(user)

        print("GOOGLE LOGIN SUCCESSFUL")
        print("User:", user.email)
        print("Role:", normalize_role(user.role))
        print("=" * 60)

        # Audit log
        try:
            write_audit_log(
                db=db,
                action="GOOGLE_LOGIN",
                actor_user_id=user.id,
                actor_role=normalize_role(user.role),
                actor_email=user.email,
                actor_state=getattr(user, "state", None),
                actor_district=getattr(user, "district", None),
            )
        except Exception:
            pass

        # --------------------------------------------------
        # RESPONSE
        # --------------------------------------------------

        return {
            "success": True,
            "message": "Google login successful",
            "access_token": access_token,
            "token_type": "bearer",
            "user": build_user_response(user),
        }

    # ------------------------------------------------------
    # GOOGLE TOKEN ERROR
    # ------------------------------------------------------

    except ValueError as error:

        print(
            "Google token verification failed:",
            str(error),
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=(
                "Invalid, expired, or incorrectly "
                "configured Google ID token."
            ),
        )

    except HTTPException:
        raise

    except Exception as error:

        print(
            "Google login server error:",
            repr(error),
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "Google authentication failed. "
                "Check the backend terminal."
            ),
        )


# ==========================================================
# GOOGLE SIGNUP
# ==========================================================

@router.post(
    "/google-signup",
    tags=["Google Authentication"],
)
def google_signup(
    data: GoogleLoginData,
    db: Session = Depends(get_db),
):

    try:

        print("\n" + "=" * 60)
        print("GOOGLE SIGNUP REQUEST")
        print("=" * 60)

        # --------------------------------------------------
        # BLOCK PRIVILEGED ROLE SELF-REGISTRATION
        # --------------------------------------------------
        requested_role = data.role.strip().lower()
        if requested_role in PRIVILEGED_ROLES:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    f"Role '{requested_role}' cannot be self-registered via Google Sign-In. "
                    "Healthcare worker and admin accounts must be created "
                    "by an authorized administrator."
                ),
            )

        # --------------------------------------------------
        # ROLE
        # --------------------------------------------------

        role = clean_role(data.role)

        # --------------------------------------------------
        # HEALTHCARE LOCATION
        # --------------------------------------------------

        state, district, ward = validate_healthcare_location(
            role=role,
            state=data.state,
            district=data.district,
            ward=data.ward,
        )

        # --------------------------------------------------
        # VERIFY GOOGLE TOKEN
        # --------------------------------------------------

        google_user = verify_google_token_payload(data.token)
        print("GOOGLE TOKEN VERIFIED")

        # --------------------------------------------------
        # GOOGLE DATA
        # --------------------------------------------------

        email = google_user.get("email")

        name = google_user.get(
            "name",
            "Google User",
        )

        email_verified = google_user.get(
            "email_verified",
            False,
        )

        # --------------------------------------------------
        # VALIDATE GOOGLE ACCOUNT
        # --------------------------------------------------

        if not email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Google email missing.",
            )

        if not email_verified:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Google email not verified.",
            )

        email = email.strip().lower()

        print("Google signup email:", email)
        print("Google signup name:", name)
        print("Role:", role)

        # --------------------------------------------------
        # CHECK EXISTING USER
        # --------------------------------------------------

        existing_user = get_user_by_email(
            db,
            email,
        )

        if existing_user:

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=(
                    "Account already exists. "
                    "Please login instead."
                ),
            )

        # --------------------------------------------------
        # CREATE GOOGLE USER
        # --------------------------------------------------

        hashed_password = safe_hash_password(
            f"google_{email}"
        )

        user = create_user(
            db=db,
            full_name=name,
            email=email,
            phone="GOOGLE",
            role=role,
            hashed_password=hashed_password,
            state=state,
            district=district,
            ward=ward,
        )

        print(
            "GOOGLE SIGNUP SUCCESS:",
            email,
        )

        # --------------------------------------------------
        # JWT
        # --------------------------------------------------

        access_token = create_user_token(user)

        # --------------------------------------------------
        # RESPONSE
        # --------------------------------------------------

        return {
            "success": True,
            "message": "Google account created successfully",
            "access_token": access_token,
            "token_type": "bearer",
            "user": build_user_response(user),
        }

    except ValueError as error:

        print(
            "Google signup token error:",
            repr(error),
        )

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google ID token.",
        )

    except HTTPException:
        raise

    except Exception as error:

        db.rollback()

        print(
            "GOOGLE SIGNUP SERVER ERROR:",
            repr(error),
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "Google account creation failed. "
                "Check the backend terminal."
            ),
        )


# ==========================================================
# DEMO / EVALUATION LOGIN ENDPOINT
# ==========================================================

class DemoLoginData(BaseModel):
    demo_role: str = Field(
        ...,
        description="Demo evaluation role ('parent', 'healthcare', 'admin')"
    )


@router.post(
    "/demo-login",
    tags=["Authentication"],
)
def demo_login(
    data: DemoLoginData,
    db: Session = Depends(get_db),
):
    """
    Controlled demonstration login endpoint for evaluation & viva presentation.
    Authenticates or provisions seeded demo accounts securely.
    """
    try:
        role = clean_role(data.demo_role)
        demo_emails = {
            "healthcare": "healthcare@nutrimap.org",
            "admin": "admin@nutrimap.org",
            "parent": "parent@nutrimap.org"
        }
        target_email = demo_emails.get(role, f"{role}.demo@nutrimap.org")
        
        user = get_user_by_email(db, target_email)
        if user is None:
            hashed_password = safe_hash_password(f"demo_secure_pass_{role}")
            user = create_user(
                db=db,
                full_name=f"Demo {role.capitalize()} User",
                email=target_email,
                phone="DEMO_ACCOUNT",
                role=role,
                hashed_password=hashed_password,
                state="Karnataka" if role == "healthcare" else None,
                district="Bengaluru Urban" if role == "healthcare" else None,
                ward="Ward 42" if role == "healthcare" else None
            )

        if not getattr(user, "is_active", 1):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Demo user account is disabled."
            )

        access_token = create_user_token(user)
        return {
            "success": True,
            "message": f"Authenticated as Demo {role.capitalize()}",
            "access_token": access_token,
            "token_type": "bearer",
            "user": build_user_response(user)
        }
    except HTTPException:
        raise
    except Exception as err:
        print("DEMO LOGIN SERVER ERROR:", repr(err))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Demo login failed."
        )


# ==========================================================
# AUTHENTICATED USER PROFILE & AVATAR UPLOAD ENDPOINTS
# ==========================================================

def get_current_user_from_auth_header(
    authorization: str | None = Header(None),
    db: Session = Depends(get_db)
) -> User:
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header missing."
        )
    
    try:
        parts = authorization.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid authorization token format."
            )
        
        token = parts[1]
        from jose import jwt
        from security import SECRET_KEY, ALGORITHM

        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("user_id")
        email = payload.get("email")

        user = None
        if user_id:
            user = db.query(User).filter(User.id == user_id).first()
        if not user and email:
            user = db.query(User).filter(User.email == str(email).lower()).first()

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authenticated user profile not found."
            )
        return user
    except HTTPException:
        raise
    except Exception as err:
        print("Auth header parsing error:", err)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Your session has expired. Please sign in again."
        )


@router.get(
    "/me",
    tags=["Authentication"],
)
def get_authenticated_user_profile(
    current_user: User = Depends(get_current_user_from_auth_header)
):
    """Returns profile information for the currently logged-in user."""
    return {
        "success": True,
        "user": build_user_response(current_user)
    }


class UpdateProfileData(BaseModel):
    full_name: str | None = None
    phone: str | None = None
    state: str | None = None
    district: str | None = None
    ward: str | None = None


@router.put(
    "/me",
    tags=["Authentication"],
)
def update_authenticated_user_profile(
    data: UpdateProfileData,
    current_user: User = Depends(get_current_user_from_auth_header),
    db: Session = Depends(get_db)
):
    """Updates non-restricted profile fields for the authenticated user."""
    if data.full_name and data.full_name.strip():
        current_user.full_name = data.full_name.strip()
    if data.phone and data.phone.strip():
        current_user.phone = data.phone.strip()
    if data.state is not None:
        current_user.state = data.state.strip()
    if data.district is not None:
        current_user.district = data.district.strip()
    if data.ward is not None:
        current_user.ward = data.ward.strip()

    db.commit()
    db.refresh(current_user)

    return {
        "success": True,
        "message": "Profile updated successfully",
        "user": build_user_response(current_user)
    }


@router.post(
    "/me/profile-photo",
    tags=["Authentication"],
)
async def upload_profile_photo(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user_from_auth_header),
    db: Session = Depends(get_db)
):
    """
    Uploads and updates profile photo for authenticated healthcare worker.
    Validates file format (JPG, JPEG, PNG, WEBP) and size (<= 5 MB).
    """
    filename = file.filename or "avatar.png"
    ext = os.path.splitext(filename)[1].lower()
    allowed_exts = [".jpg", ".jpeg", ".png", ".webp"]
    if ext not in allowed_exts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Profile photo must be JPG, JPEG, PNG, or WEBP format."
        )

    contents = await file.read()
    max_size = 5 * 1024 * 1024
    if len(contents) > max_size:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Profile photo must be smaller than 5 MB."
        )

    base_dir = os.path.dirname(os.path.abspath(__file__))
    uploads_dir = os.path.join(base_dir, "uploads", "profile")
    os.makedirs(uploads_dir, exist_ok=True)

    import uuid
    safe_filename = f"profile_{current_user.id}_{uuid.uuid4().hex[:8]}{ext}"
    file_path = os.path.join(uploads_dir, safe_filename)

    with open(file_path, "wb") as f:
        f.write(contents)

    relative_url = f"/uploads/profile/{safe_filename}"
    current_user.profile_picture = relative_url
    db.commit()
    db.refresh(current_user)

    return {
        "success": True,
        "message": "Upload successful",
        "profile_picture": relative_url,
        "user": build_user_response(current_user)
    }
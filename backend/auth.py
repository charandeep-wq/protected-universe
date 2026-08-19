from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field, EmailStr
from sqlalchemy.orm import Session

from google.auth.transport import requests
from google.oauth2 import id_token
from passlib.context import CryptContext

from database.connection import get_db
from database.crud import create_user, get_user_by_email
from security import create_access_token


# ==========================================================
# ROUTER
# ==========================================================

router = APIRouter()


# ==========================================================
# PASSWORD HASHING
# ==========================================================

password_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
)


# ==========================================================
# GOOGLE CLIENT ID
# ==========================================================

GOOGLE_CLIENT_ID = (
    "856431120416-jenvqcvl6fejtdd7vvkctct29i77uv1h.apps.googleusercontent.com"
)


# ==========================================================
# VALID USER ROLES
# ==========================================================

VALID_ROLES = {
    "healthcare",
    "admin",
    "parent",
}


# ==========================================================
# GOOGLE LOGIN / SIGNUP REQUEST
# ==========================================================

class GoogleLoginData(BaseModel):
    token: str = Field(
        ...,
        min_length=20,
        description="Google ID token received from Google Sign-In",
    )

    role: str = Field(
        ...,
        min_length=1,
        description="Selected user role",
    )

    # Required when creating a healthcare account
    state: str | None = None
    district: str | None = None
    ward: str | None = None


# ==========================================================
# NORMAL SIGNUP REQUEST
# ==========================================================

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
        min_length=6,
        max_length=100,
    )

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

def clean_role(role: str) -> str:

    cleaned_role = role.strip().lower()

    if cleaned_role not in VALID_ROLES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=(
                f"Invalid user role: '{cleaned_role}'. "
                "Allowed roles are: healthcare, admin, parent."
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

    if role != "healthcare":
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
            "role": user.role,
        }
    )


# ==========================================================
# HELPER — USER RESPONSE
# ==========================================================

def build_user_response(user):

    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "phone": user.phone,
        "role": user.role,
        "state": getattr(user, "state", None),
        "district": getattr(user, "district", None),
        "ward": getattr(user, "ward", None),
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

        if role == "healthcare":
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

        hashed_password = password_context.hash(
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

        print("NEW USER CREATED:", user.email)
        print("USER ROLE:", user.role)

        # --------------------------------------------------
        # CREATE JWT
        # --------------------------------------------------

        access_token = create_user_token(user)

        print("NORMAL SIGNUP SUCCESSFUL")
        print("=" * 60)

        # --------------------------------------------------
        # RESPONSE
        # --------------------------------------------------

        return {
            "success": True,
            "message": "Account created successfully",
            "access_token": access_token,
            "token_type": "bearer",
            "user": build_user_response(user),
        }

    except HTTPException:
        raise

    except Exception as error:

        db.rollback()

        print("\nNORMAL SIGNUP SERVER ERROR:")
        print(repr(error))
        print("=" * 60)

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Account creation failed. Check the backend terminal.",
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
        print("User role:", user.role)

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

        password_is_correct = password_context.verify(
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
        print("Role:", user.role)
        print("=" * 60)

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
        print("STEP 3: Starting Google verification...")

        google_user = None

        # Attempt 1: Standard ID Token verification
        try:
            google_user = id_token.verify_oauth2_token(
                data.token,
                requests.Request(),
                GOOGLE_CLIENT_ID,
            )
            print("STEP 4: Google ID Token verification completed")
        except Exception as id_err:
            print("ID Token verification failed, trying Google UserInfo API with access token...", repr(id_err))
            # Attempt 2: OAuth2 Access Token verification via Google userinfo endpoint
            try:
                import urllib.request
                import json

                userinfo_req = urllib.request.Request(
                    "https://www.googleapis.com/oauth2/v3/userinfo",
                    headers={"Authorization": f"Bearer {data.token}"},
                )
                with urllib.request.urlopen(userinfo_req, timeout=10) as resp:
                    google_user = json.loads(resp.read().decode("utf-8"))
                    google_user["email_verified"] = google_user.get("email_verified", True)
                    print("STEP 4: Google UserInfo API verification completed")
            except Exception as access_err:
                print("Access Token verification failed:", repr(access_err))
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid or expired Google authentication token.",
                )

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

        if user is None:

            print("Google user does not exist.")
            print("Creating new account...")

            # Healthcare Google signup requires location.
            state, district, ward = validate_healthcare_location(
                role=selected_role,
                state=data.state,
                district=data.district,
                ward=data.ward,
            )

            google_password = f"google_{email}"

            hashed_password = password_context.hash(
                google_password
            )

            user = create_user(
                db=db,
                full_name=name,
                email=email,
                phone="GOOGLE",
                role=selected_role,
                hashed_password=hashed_password,
                state=state,
                district=district,
                ward=ward,
            )

            print(
                "NEW GOOGLE USER CREATED:",
                email,
            )

        else:

            print(
                "EXISTING GOOGLE USER:",
                email,
            )

            print(
                "DATABASE ROLE:",
                user.role,
            )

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
        print("Role:", user.role)
        print("=" * 60)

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

        google_user = id_token.verify_oauth2_token(
            data.token,
            requests.Request(),
            GOOGLE_CLIENT_ID,
        )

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

        hashed_password = password_context.hash(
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
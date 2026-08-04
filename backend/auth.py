from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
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
# GOOGLE LOGIN REQUEST MODEL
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
        description="Role selected by the user",
    )
    # ==========================================================
# NORMAL SIGNUP REQUEST MODEL
# ==========================================================

class SignupData(BaseModel):

    full_name: str = Field(
        ...,
        min_length=2,
        max_length=100
    )

    email: str = Field(
        ...,
        min_length=5,
        max_length=150
    )

    phone: str = Field(
        ...,
        min_length=5,
        max_length=20
    )

    password: str = Field(
        ...,
        min_length=6,
        max_length=100
    )

    role: str = Field(
        ...,
        min_length=1
    )


# ==========================================================
# NORMAL LOGIN REQUEST MODEL
# ==========================================================

class LoginData(BaseModel):

    email: str = Field(
        ...,
        min_length=5,
        max_length=150
    )

    password: str = Field(
        ...,
        min_length=6,
        max_length=100
    )

# ==========================================================
# NORMAL EMAIL/PASSWORD SIGNUP ENDPOINT
# ==========================================================

@router.post(
    "/signup",
    tags=["Authentication"]
)
def signup(
    data: SignupData,
    db: Session = Depends(get_db)
):

    try:

        print("\n" + "=" * 60)
        print("NORMAL SIGNUP REQUEST RECEIVED")
        print("=" * 60)

        print(
            "Full name:",
            repr(data.full_name)
        )

        print(
            "Email:",
            repr(data.email)
        )

        print(
            "Phone:",
            repr(data.phone)
        )

        print(
            "Role received:",
            repr(data.role)
        )

        print(
            "Password length:",
            len(data.password)
        )

        print("=" * 60)


        # ==================================================
        # CLEAN DATA
        # ==================================================

        full_name = (
            data.full_name
            .strip()
        )

        email = (
            data.email
            .strip()
            .lower()
        )

        phone = (
            data.phone
            .strip()
        )

        role = (
            data.role
            .strip()
            .lower()
        )


        # ==================================================
        # VALIDATE ROLE
        # ==================================================

        print(
            "Cleaned role:",
            repr(role)
        )

        print(
            "Allowed roles:",
            VALID_ROLES
        )


        if role not in VALID_ROLES:

            print(
                "INVALID ROLE RECEIVED:",
                repr(role)
            )

            raise HTTPException(
                status_code=(
                    status.HTTP_400_BAD_REQUEST
                ),
                detail=(
                    f"Invalid user role: '{role}'. "
                    "Allowed roles are: "
                    "healthcare, admin, parent."
                )
            )


        # ==================================================
        # VALIDATE FULL NAME
        # ==================================================

        if len(full_name) < 2:

            raise HTTPException(
                status_code=(
                    status.HTTP_400_BAD_REQUEST
                ),
                detail=(
                    "Full name must contain "
                    "at least 2 characters."
                )
            )


        # ==================================================
        # VALIDATE EMAIL
        # ==================================================

        if (
            "@" not in email
            or
            "." not in email.split("@")[-1]
        ):

            raise HTTPException(
                status_code=(
                    status.HTTP_400_BAD_REQUEST
                ),
                detail=(
                    "Please enter a valid "
                    "email address."
                )
            )


        # ==================================================
        # VALIDATE PHONE
        # ==================================================

        if len(phone) < 5:

            raise HTTPException(
                status_code=(
                    status.HTTP_400_BAD_REQUEST
                ),
                detail=(
                    "Please enter a valid "
                    "phone number."
                )
            )


        # ==================================================
        # CHECK EXISTING USER
        # ==================================================

        existing_user = (
            get_user_by_email(
                db,
                email
            )
        )


        if existing_user:

            raise HTTPException(
                status_code=(
                    status.HTTP_409_CONFLICT
                ),
                detail=(
                    "An account with this email "
                    "already exists. Please login."
                )
            )


        # ==================================================
        # HASH PASSWORD
        # ==================================================

        hashed_password = (
            password_context.hash(
                data.password
            )
        )


        # ==================================================
        # CREATE USER
        # ==================================================

        user = create_user(
            db=db,
            full_name=full_name,
            email=email,
            phone=phone,
            role=role,
            hashed_password=(
                hashed_password
            )
        )


        print(
            "NEW USER CREATED:",
            user.email
        )

        print(
            "USER ROLE:",
            user.role
        )


        # ==================================================
        # CREATE JWT TOKEN
        # ==================================================

        access_token = (
            create_access_token(
                {
                    "user_id": (
                        user.id
                    ),

                    "email": (
                        user.email
                    ),

                    "role": (
                        user.role
                    )
                }
            )
        )


        print(
            "NORMAL SIGNUP SUCCESSFUL"
        )

        print(
            "=" * 60
        )


        # ==================================================
        # RETURN SUCCESS RESPONSE
        # ==================================================

        return {

            "success": True,

            "message": (
                "Account created successfully"
            ),

            "access_token": (
                access_token
            ),

            "token_type": (
                "bearer"
            ),

            "user": {

                "id": (
                    user.id
                ),

                "full_name": (
                    user.full_name
                ),

                "email": (
                    user.email
                ),

                "phone": (
                    user.phone
                ),

                "role": (
                    user.role
                )

            }

        }


    # ======================================================
    # KEEP FASTAPI ERRORS
    # ======================================================

    except HTTPException:

        raise


    # ======================================================
    # UNEXPECTED ERROR
    # ======================================================

    except Exception as error:

        db.rollback()

        print(
            "\nNORMAL SIGNUP SERVER ERROR:"
        )

        print(
            repr(error)
        )

        print(
            "=" * 60
        )


        raise HTTPException(
            status_code=(
                status.HTTP_500_INTERNAL_SERVER_ERROR
            ),
            detail=(
                "Account creation failed. "
                "Check the backend terminal."
            )
        )
# ==========================================================
# NORMAL EMAIL/PASSWORD LOGIN ENDPOINT
# ==========================================================

@router.post(
    "/login",
    tags=["Authentication"]
)
def login(
    data: LoginData,
    db: Session = Depends(get_db)
):

    try:

        print("\n" + "=" * 60)
        print("NORMAL LOGIN REQUEST RECEIVED")
        print("=" * 60)

        # ==================================================
        # CLEAN EMAIL
        # ==================================================

        email = (
            data.email
            .strip()
            .lower()
        )

        print(
            "Login email:",
            email
        )

        # ==================================================
        # FIND USER
        # ==================================================

        user = get_user_by_email(
            db,
            email
        )
        print(
    "User found:",
    user is not None
)
        if user is not None:
            print(
        "Database email:",
        user.email
    )
            print(
        "User role:",
        user.role
    )

        # ==================================================
        # CHECK USER EXISTS
        # ==================================================

        if user is None:

            raise HTTPException(
                status_code=(
                    status.HTTP_401_UNAUTHORIZED
                ),
                detail=(
                    "Invalid email or password."
                )
            )

        # ==================================================
        # CHECK ACCOUNT STATUS
        # ==================================================

        if user.is_active != 1:

            raise HTTPException(
                status_code=(
                    status.HTTP_403_FORBIDDEN
                ),
                detail=(
                    "This account is inactive. "
                    "Please contact the administrator."
                )
            )

        # ==================================================
        # VERIFY PASSWORD
        # ==================================================

        password_is_correct = (
            password_context.verify(
                data.password,
                user.hashed_password
            )
        )
        print(
    "Password correct:",
    password_is_correct
)

        if not password_is_correct:

            raise HTTPException(
                status_code=(
                    status.HTTP_401_UNAUTHORIZED
                ),
                detail=(
                    "Invalid email or password."
                )
            )

        # ==================================================
        # CREATE JWT ACCESS TOKEN
        # ==================================================

        access_token = (
            create_access_token(
                {
                    "user_id": user.id,

                    "email": user.email,

                    "role": user.role
                }
            )
        )

        print(
            "NORMAL LOGIN SUCCESSFUL:"
        )

        print(
            "User:",
            user.email
        )

        print(
            "Role:",
            user.role
        )

        print(
            "=" * 60
        )

        # ==================================================
        # RETURN LOGIN RESPONSE
        # ==================================================

        return {

            "success": True,

            "message": (
                "Login successful"
            ),

            "access_token": (
                access_token
            ),

            "token_type": (
                "bearer"
            ),

            "user": {

                "id": (
                    user.id
                ),

                "full_name": (
                    user.full_name
                ),

                "email": (
                    user.email
                ),

                "phone": (
                    user.phone
                ),

                "role": (
                    user.role
                )

            }

        }


    # ======================================================
    # KEEP FASTAPI HTTP ERRORS
    # ======================================================

    except HTTPException:

        raise


    # ======================================================
    # UNEXPECTED SERVER ERROR
    # ======================================================

    except Exception as error:

        print(
            "\nNORMAL LOGIN SERVER ERROR:"
        )

        print(
            repr(error)
        )

        print(
            "=" * 60
        )

        raise HTTPException(
            status_code=(
                status.HTTP_500_INTERNAL_SERVER_ERROR
            ),
            detail=(
                "Login failed. "
                "Check the backend terminal."
            )
        )


# ==========================================================
# GOOGLE LOGIN ENDPOINT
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

        # ==================================================
        # VALIDATE USER ROLE
        # ==================================================

        role = data.role.strip().lower()

        if role not in VALID_ROLES:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Invalid user role. "
                    "Allowed roles are: "
                    "healthcare, admin, parent."
                ),
            )


        # ==================================================
        # GOOGLE LOGIN DEBUG INFORMATION
        # ==================================================

        print("\n" + "=" * 60)

        print(
            "GOOGLE LOGIN REQUEST RECEIVED"
        )

        print(
            "Selected role:",
            role,
        )


        # ==================================================
        # VERIFY GOOGLE ID TOKEN
        # ==================================================

        google_user = (
            id_token.verify_oauth2_token(
                data.token,
                requests.Request(),
                GOOGLE_CLIENT_ID,
            )
        )


        # ==================================================
        # EXTRACT GOOGLE USER INFORMATION
        # ==================================================

        email = google_user.get(
            "email"
        )

        name = google_user.get(
            "name",
            "Google User",
        )

        email_verified = google_user.get(
            "email_verified",
            False,
        )


        # ==================================================
        # VALIDATE GOOGLE ACCOUNT
        # ==================================================

        if not email:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Google account did not "
                    "provide an email address."
                ),
            )


        if not email_verified:

            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "The Google email address "
                    "is not verified."
                ),
            )


        # ==================================================
        # NORMALIZE EMAIL
        # ==================================================

        email = email.strip().lower()


        print(
            "Google user email:",
            email,
        )

        print(
            "Google user name:",
            name,
        )


        # ==================================================
        # FIND EXISTING USER
        # ==================================================

        user = get_user_by_email(
            db,
            email,
        )


        # ==================================================
        # CREATE NEW USER IF NOT FOUND
        # ==================================================

        if user is None:

            # This is only used because the
            # current database requires a password.
            # Google authentication does not use it.

            google_password = (
                f"google_{email}"
            )

            hashed_password = (
                password_context.hash(
                    google_password
                )
            )


            user = create_user(
                db=db,
                full_name=name,
                email=email,
                phone="GOOGLE",
                role=role,
                hashed_password=hashed_password,
            )


            print(
                "New Google user created:",
                email,
            )


        else:

            print(
                "Existing user found:",
                email,
            )


        # ==================================================
        # CREATE JWT ACCESS TOKEN
        # ==================================================

        access_token = create_access_token(
            {
                "user_id": user.id,
                "email": user.email,
                "role": user.role,
            }
        )


        # ==================================================
        # SUCCESS MESSAGE
        # ==================================================

        print(
            "Google login successful"
        )

        print(
            "=" * 60
        )


        # ==================================================
        # RETURN LOGIN RESPONSE
        # ==================================================

        return {

            "success": True,

            "message": (
                "Google login successful"
            ),

            "access_token": (
                access_token
            ),

            "token_type": (
                "bearer"
            ),

            "user": {

                "id": (
                    user.id
                ),

                "full_name": (
                    user.full_name
                ),

                "email": (
                    user.email
                ),

                "phone": (
                    user.phone
                ),

                "role": (
                    user.role
                ),

            },

        }


    # ======================================================
    # INVALID OR EXPIRED GOOGLE TOKEN
    # ======================================================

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


    # ======================================================
    # RE-RAISE FASTAPI HTTP ERRORS
    # ======================================================

    except HTTPException:

        raise



    # ======================================================
    # UNEXPECTED SERVER ERROR
    # ======================================================

    except Exception as error:

        print(
            "Google login server error:",
            str(error),
        )

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=(
                "Google authentication failed. "
                "Check the backend terminal."
            ),
        )
@router.post(
    "/google-signup",
    tags=["Google Authentication"]
)
def google_signup(
    data: GoogleLoginData,
    db: Session = Depends(get_db)
):

    # ==============================
    # CHECK ROLE
    # ==============================

    role = data.role.strip().lower()

    if role not in VALID_ROLES:

        raise HTTPException(
            status_code=400,
            detail="Invalid role"
        )


    # ==============================
    # VERIFY GOOGLE TOKEN
    # ==============================

    try:

        google_user = id_token.verify_oauth2_token(
            data.token,
            requests.Request(),
            GOOGLE_CLIENT_ID
        )


        print("==============================")
        print("GOOGLE TOKEN VERIFIED")
        print(google_user)
        print("==============================")


    except Exception as e:

        print("==============================")
        print("GOOGLE TOKEN ERROR")
        print(e)
        print("==============================")


        raise HTTPException(
            status_code=400,
            detail=str(e)
        )


    # ==============================
    # GET GOOGLE USER DATA
    # ==============================

    email = google_user.get("email")

    name = google_user.get(
        "name",
        "Google User"
    )

    email_verified = google_user.get(
        "email_verified",
        False
    )


    if not email:

        raise HTTPException(
            status_code=400,
            detail="Google email missing"
        )


    if not email_verified:

        raise HTTPException(
            status_code=400,
            detail="Google email not verified"
        )


    email = email.lower().strip()



    # ==============================
    # CHECK EXISTING USER
    # ==============================

    existing_user = get_user_by_email(
        db,
        email
    )


    if existing_user:

        raise HTTPException(
            status_code=409,
            detail="Account already exists. Please login instead."
        )



    # ==============================
    # CREATE NEW USER
    # ==============================

    hashed_password = password_context.hash(
        f"google_{email}"
    )


    user = create_user(
        db=db,
        full_name=name,
        email=email,
        phone="GOOGLE",
        role=role,
        hashed_password=hashed_password
    )



    # ==============================
    # CREATE JWT TOKEN
    # ==============================

    token = create_access_token(
        {
            "user_id": user.id,
            "email": user.email,
            "role": user.role
        }
    )



    print("GOOGLE SIGNUP SUCCESS")
    print("USER CREATED:", email)



    # ==============================
    # RESPONSE
    # ==============================

    return {

        "success": True,

        "message":
        "Google account created successfully",

        "access_token": token,

        "user": {

            "id": user.id,

            "full_name": user.full_name,

            "email": user.email,

            "role": user.role

        }

    }
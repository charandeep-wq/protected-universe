"""
NutriMap — Head Admin Bootstrap CLI Script (v2)
=================================================
Runs the migration first, then creates the Head Admin.
Completely self-contained — no need to run migrate.py separately.

USAGE:
    cd backend
    python create_head_admin.py
"""

import sys
import os
import getpass

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# ----------------------------------------------------------
# Step 0: Auto-run migration to ensure all columns exist
# ----------------------------------------------------------
print("\nChecking database schema...")

from database.connection import engine, Base
from sqlalchemy import text

def ensure_columns():
    """Add any missing columns before ORM is used."""
    column_additions = [
        ("users", "google_id",       "VARCHAR"),
        ("users", "profile_picture", "VARCHAR"),
        ("users", "email_verified",  "BOOLEAN DEFAULT TRUE NOT NULL"),
        ("users", "last_login_at",   "TIMESTAMP"),
        ("child_predictions", "created_by_user_id", "INTEGER"),
    ]
    with engine.connect() as conn:
        for table, col, col_def in column_additions:
            result = conn.execute(text(
                "SELECT COUNT(*) FROM information_schema.columns "
                "WHERE table_name = :t AND column_name = :c"
            ), {"t": table, "c": col})
            if result.scalar() == 0:
                print(f"  Adding missing column: {table}.{col}")
                conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {col} {col_def}"))
                conn.commit()

        # Create new tables (admin_scopes, audit_logs, worker_assignments)
        from database.models import AdminScope, AuditLog, WorkerAssignment  # noqa
        Base.metadata.create_all(bind=engine)

    print("  Schema OK.\n")

try:
    ensure_columns()
except Exception as e:
    print(f"  Schema check warning (non-fatal): {e}\n")

# ----------------------------------------------------------
# Step 1: Now safely import ORM models
# ----------------------------------------------------------
from sqlalchemy.orm import Session
from database.models import User
from auth import safe_hash_password


def create_head_admin():
    print("=" * 60)
    print("  NutriMap — Head Admin Bootstrap")
    print("=" * 60)

    from database.connection import SessionLocal
    db: Session = SessionLocal()

    try:
        # Check if a head_admin already exists
        existing = db.query(User).filter(User.role == "head_admin").first()
        if existing:
            print(f"\n[WARNING] A head_admin already exists: {existing.email}")
            confirm = input("Do you want to create another head_admin? [y/N]: ").strip().lower()
            if confirm != "y":
                print("Aborted. No changes made.")
                return

        print("\nEnter Head Admin details:")
        print("-" * 40)

        full_name = input("Full name: ").strip()
        if len(full_name) < 2:
            print("ERROR: Full name must be at least 2 characters.")
            return

        email = input("Email address: ").strip().lower()
        if "@" not in email or "." not in email:
            print("ERROR: Invalid email address.")
            return

        email_exists = db.query(User).filter(User.email == email).first()
        if email_exists:
            print(f"ERROR: An account with email '{email}' already exists.")
            return

        phone = input("Phone number: ").strip()
        if len(phone) < 5:
            print("ERROR: Phone number must be at least 5 characters.")
            return

        password = getpass.getpass("Password (min 8 characters): ")
        if len(password) < 8:
            print("ERROR: Password must be at least 8 characters.")
            return

        password_confirm = getpass.getpass("Confirm password: ")
        if password != password_confirm:
            print("ERROR: Passwords do not match.")
            return

        print("\nCreating Head Admin account...")
        hashed_password = safe_hash_password(password)
        del password
        del password_confirm

        head_admin = User(
            full_name=full_name,
            email=email,
            phone=phone,
            role="head_admin",
            hashed_password=hashed_password,
            is_active=1,
            email_verified=True,
        )

        db.add(head_admin)
        db.commit()
        db.refresh(head_admin)

        print("\n" + "=" * 60)
        print("  HEAD ADMIN CREATED SUCCESSFULLY")
        print("=" * 60)
        print(f"  Name  : {head_admin.full_name}")
        print(f"  Email : {head_admin.email}")
        print(f"  Role  : {head_admin.role}")
        print(f"  ID    : {head_admin.id}")
        print("=" * 60)
        print("\n[IMPORTANT] Store the credentials securely.")
        print("This account has unrestricted access to NutriMap.\n")

    except KeyboardInterrupt:
        print("\n\nAborted by user.")
        db.rollback()

    except Exception as e:
        print(f"\nERROR: {e}")
        db.rollback()
        raise

    finally:
        db.close()


if __name__ == "__main__":
    create_head_admin()

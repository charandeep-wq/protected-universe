"""
NutriMap — Database Migration Script
=====================================
Safely adds all missing columns to existing PostgreSQL tables
and creates any new tables that don't exist yet.

Run this once:
    cd backend
    python migrate.py

Safe to run multiple times — uses IF NOT EXISTS / column existence checks.
"""

import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from database.connection import engine, Base
from database.models import (
    AdminScope, AuditLog, WorkerAssignment,
    ChildPrediction, User
)
from sqlalchemy import text

def column_exists(conn, table, column):
    result = conn.execute(text("""
        SELECT COUNT(*) FROM information_schema.columns
        WHERE table_name = :table AND column_name = :column
    """), {"table": table, "column": column})
    return result.scalar() > 0

def run_migration():
    print("\n" + "=" * 60)
    print("  NutriMap Database Migration")
    print("=" * 60)

    with engine.connect() as conn:
        # -------------------------------------------------------
        # 1. Add missing columns to users table
        # -------------------------------------------------------
        print("\n[1/4] Checking users table columns...")

        user_columns = [
            ("google_id",       "VARCHAR"),
            ("profile_picture", "VARCHAR"),
            ("email_verified",  "BOOLEAN DEFAULT TRUE NOT NULL"),
            ("last_login_at",   "TIMESTAMP"),
        ]

        for col_name, col_def in user_columns:
            if not column_exists(conn, "users", col_name):
                print(f"  Adding column: users.{col_name}")
                conn.execute(text(f'ALTER TABLE users ADD COLUMN {col_name} {col_def}'))
                conn.commit()
            else:
                print(f"  OK: users.{col_name} already exists")

        # -------------------------------------------------------
        # 2. Add missing column to child_predictions table
        # -------------------------------------------------------
        print("\n[2/4] Checking child_predictions table columns...")

        if not column_exists(conn, "child_predictions", "created_by_user_id"):
            print("  Adding column: child_predictions.created_by_user_id")
            conn.execute(text("""
                ALTER TABLE child_predictions
                ADD COLUMN created_by_user_id INTEGER REFERENCES users(id)
            """))
            conn.commit()
        else:
            print("  OK: child_predictions.created_by_user_id already exists")

        # -------------------------------------------------------
        # 3. Create new tables (admin_scopes, audit_logs, worker_assignments)
        # -------------------------------------------------------
        print("\n[3/4] Creating new security tables if not exist...")
        Base.metadata.create_all(bind=engine)
        print("  OK: admin_scopes, audit_logs, worker_assignments tables ready")

        # -------------------------------------------------------
        # 4. Create index on users.google_id if not exists
        # -------------------------------------------------------
        print("\n[4/4] Ensuring indexes...")
        try:
            conn.execute(text("""
                CREATE INDEX IF NOT EXISTS ix_users_google_id ON users (google_id)
            """))
            conn.commit()
            print("  OK: index ix_users_google_id")
        except Exception as e:
            print(f"  Index warning (non-fatal): {e}")
            conn.rollback()

    print("\n" + "=" * 60)
    print("  MIGRATION COMPLETE — All columns and tables are up to date.")
    print("=" * 60)
    print("\nYou can now run: python create_head_admin.py\n")

if __name__ == "__main__":
    run_migration()

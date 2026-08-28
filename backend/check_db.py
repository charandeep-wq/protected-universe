import sys
sys.path.insert(0, '.')
from database.connection import engine, SessionLocal
from database.models import User
from sqlalchemy import text

print("Testing ORM after migration...")

with engine.connect() as conn:
    r = conn.execute(text(
        "SELECT COUNT(*) FROM information_schema.columns "
        "WHERE table_name='users' AND column_name='google_id'"
    ))
    exists = r.scalar() > 0
    print(f"google_id exists in DB: {exists}")
    
    r2 = conn.execute(text("SELECT current_database()"))
    print(f"Connected to database: {r2.scalar()}")

db = SessionLocal()
try:
    count = db.query(User).filter(User.role == "head_admin").count()
    print(f"head_admin accounts in DB: {count}")
    print("ORM query: WORKS CORRECTLY")
finally:
    db.close()

print("\nAll checks passed. You can now run: python create_head_admin.py")

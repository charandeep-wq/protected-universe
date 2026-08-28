import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

DEFAULT_PG_URL = os.getenv(
    "DATABASE_URL",
    "postgresql+psycopg://postgres:123456789@localhost:5432/malnutrition_db"
)

# Connect arguments & pool settings depending on driver
if DEFAULT_PG_URL.startswith("sqlite"):
    engine = create_engine(
        DEFAULT_PG_URL,
        connect_args={"check_same_thread": False}
    )
else:
    try:
        engine = create_engine(
            DEFAULT_PG_URL,
            pool_pre_ping=True,
            pool_recycle=3600,
            connect_args={"connect_timeout": 5}
        )
    except Exception as e:
        print(f"[Warning] Failed to initialize primary database engine: {e}. Falling back to SQLite.")
        SQLITE_URL = "sqlite:///./malnutrition.db"
        engine = create_engine(
            SQLITE_URL,
            connect_args={"check_same_thread": False}
        )

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
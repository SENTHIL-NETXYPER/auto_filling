"""
sqlite.py - SQLAlchemy database engine and session factory for JobPilot AI.
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from backend.database.models import Base

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATABASE_DIR = os.getenv("DATABASE_DIR", os.path.join(BASE_DIR, "data"))
DATABASE_PATH = os.path.join(DATABASE_DIR, "jobpilot.db")
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DATABASE_PATH}")

# Ensure data directory exists if using local SQLite
if DATABASE_URL.startswith("sqlite"):
    os.makedirs(os.path.dirname(DATABASE_PATH) if not os.path.exists(DATABASE_DIR) else DATABASE_DIR, exist_ok=True)

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False},
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def init_db():
    """Create all database tables defined in SQLAlchemy Base metadata."""
    Base.metadata.create_all(bind=engine)


def get_db() -> Session:
    """Dependency generator that yields an active database session and ensures closure."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

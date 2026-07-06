"""
Database models, schemas, and connection management.
"""
from backend.database.models import Base, User, Skill, Answer, Application, Preference
from backend.database.sqlite import engine, SessionLocal, init_db, get_db
from backend.database.schemas import (
    UserCreate, UserResponse,
    SkillCreate, SkillResponse,
    AnswerCreate, AnswerResponse,
    ApplicationCreate, ApplicationResponse
)

__all__ = [
    "Base", "User", "Skill", "Answer", "Application", "Preference",
    "engine", "SessionLocal", "init_db", "get_db",
    "UserCreate", "UserResponse",
    "SkillCreate", "SkillResponse",
    "AnswerCreate", "AnswerResponse",
    "ApplicationCreate", "ApplicationResponse"
]

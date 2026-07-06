"""
models.py - SQLAlchemy 2.0 ORM models for JobPilot AI relational database.
Maps users, skills, answers, applications, and preferences to SQLite tables.
"""
from datetime import datetime
from typing import List, Optional, Dict, Any
import json
from sqlalchemy import String, Float, Boolean, Text, ForeignKey, DateTime
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    email: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    phone: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    address: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    linkedin: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    github: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    portfolio: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    skills: Mapped[List["Skill"]] = relationship("Skill", back_populates="user", cascade="all, delete-orphan")
    answers: Mapped[List["Answer"]] = relationship("Answer", back_populates="user", cascade="all, delete-orphan")
    applications: Mapped[List["Application"]] = relationship("Application", back_populates="user", cascade="all, delete-orphan")
    preference: Mapped[Optional["Preference"]] = relationship("Preference", back_populates="user", uselist=False, cascade="all, delete-orphan")


class Skill(Base):
    __tablename__ = "skills"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False)
    skill_name: Mapped[str] = mapped_column(String, nullable=False)
    years: Mapped[float] = mapped_column(Float, default=0.0)
    proficiency_level: Mapped[str] = mapped_column(String, default="Intermediate")
    _projects_used: Mapped[str] = mapped_column("projects_used", Text, default="[]")
    _certificates: Mapped[str] = mapped_column("certificates", Text, default="[]")

    user: Mapped["User"] = relationship("User", back_populates="skills")

    @property
    def projects_used(self) -> List[str]:
        return json.loads(self._projects_used)

    @projects_used.setter
    def projects_used(self, value: List[str]):
        self._projects_used = json.dumps(value)

    @property
    def certificates(self) -> List[str]:
        return json.loads(self._certificates)

    @certificates.setter
    def certificates(self, value: List[str]):
        self._certificates = json.dumps(value)


class Answer(Base):
    __tablename__ = "answers"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False)
    category: Mapped[str] = mapped_column(String, nullable=False)
    question: Mapped[str] = mapped_column(String, nullable=False)
    answer: Mapped[str] = mapped_column(Text, nullable=False)
    approved: Mapped[bool] = mapped_column(Boolean, default=True)
    confidence: Mapped[float] = mapped_column(Float, default=100.0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    last_used_at: Mapped[Optional[datetime]] = mapped_column(DateTime, nullable=True)

    user: Mapped["User"] = relationship("User", back_populates="answers")


class Application(Base):
    __tablename__ = "applications"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), nullable=False)
    company: Mapped[str] = mapped_column(String, nullable=False)
    job_title: Mapped[str] = mapped_column(String, nullable=False)
    job_url: Mapped[str] = mapped_column(String, nullable=False)
    status: Mapped[str] = mapped_column(String, default="Scanned")
    applied_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    _answers_used: Mapped[str] = mapped_column("answers_used", Text, default="{}")

    user: Mapped["User"] = relationship("User", back_populates="applications")

    @property
    def answers_used(self) -> Dict[str, Any]:
        return json.loads(self._answers_used)

    @answers_used.setter
    def answers_used(self, value: Dict[str, Any]):
        self._answers_used = json.dumps(value)


class Preference(Base):
    __tablename__ = "preferences"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), unique=True, nullable=False)
    current_salary: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    expected_salary: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    notice_period: Mapped[Optional[str]] = mapped_column(String, nullable=True)
    remote_preference: Mapped[str] = mapped_column(String, default="Remote")
    relocation_willingness: Mapped[bool] = mapped_column(Boolean, default=False)
    visa_sponsorship_required: Mapped[bool] = mapped_column(Boolean, default=False)
    _preferred_cities: Mapped[str] = mapped_column("preferred_cities", Text, default="[]")

    user: Mapped["User"] = relationship("User", back_populates="preference")

    @property
    def preferred_cities(self) -> List[str]:
        return json.loads(self._preferred_cities)

    @preferred_cities.setter
    def preferred_cities(self, value: List[str]):
        self._preferred_cities = json.dumps(value)

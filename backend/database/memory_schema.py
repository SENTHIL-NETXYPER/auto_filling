"""
memory_schema.py - Complete database schema and models for JobPilot AI long-term memory.
This replaces simple files with structured SQL relational tables and data models.
"""
from dataclasses import dataclass, field
from datetime import datetime
from typing import List, Optional, Dict, Any


@dataclass
class IdentityMemory:
    """User personal contact and digital footprint details."""
    id: str
    name: str
    email: str
    phone: str
    address: str
    linkedin: str
    github: str
    portfolio: str


@dataclass
class EducationMemory:
    """Academic background, degrees, and performance."""
    id: str
    user_id: str
    college: str
    degree: str
    cgpa: str
    graduation_date: str
    coursework: List[str] = field(default_factory=list)


@dataclass
class ExperienceMemory:
    """Professional work experience and achievements."""
    id: str
    user_id: str
    company: str
    role: str
    start_date: str
    end_date: str
    responsibilities: List[str] = field(default_factory=list)
    achievements: List[str] = field(default_factory=list)
    technologies: List[str] = field(default_factory=list)


@dataclass
class ProjectMemory:
    """Deep-dive portfolio project breakdown with architectural and interview prep details."""
    id: str
    user_id: str
    project_name: str
    problem: str
    solution: str
    architecture: str
    features: List[str] = field(default_factory=list)
    stack: List[str] = field(default_factory=list)
    github_url: str = ""
    demo_url: str = ""
    duration: str = ""
    achievements: List[str] = field(default_factory=list)
    explanation: str = ""
    interview_questions: List[Dict[str, str]] = field(default_factory=list)
    screenshots: List[str] = field(default_factory=list)


@dataclass
class SkillMemory:
    """Granular technical skill expertise tracking."""
    id: str
    user_id: str
    skill_name: str  # e.g., Python, FastAPI, LLM, React, Node, Docker, SQL
    years: float
    level: str       # e.g., Beginner, Intermediate, Advanced, Expert
    projects_used: List[str] = field(default_factory=list)
    certificates: List[str] = field(default_factory=list)


@dataclass
class PreferenceMemory:
    """Job search constraints and target career preferences."""
    id: str
    user_id: str
    current_salary: str
    expected_salary: str
    notice_period: str
    remote_preference: str  # e.g., Remote, Hybrid, On-site
    relocation_willingness: bool
    visa_sponsorship_required: bool
    preferred_cities: List[str] = field(default_factory=list)


@dataclass
class AnswerMemory:
    """Storehouse for all user-approved and AI-generated screening question answers."""
    id: str
    user_id: str
    category: str  # e.g., "Tell me about yourself", "Strengths", "Weaknesses", "Leadership", "Conflict", "Failure", "Why us"
    question: str
    answer: str
    approved: bool = True
    created_at: datetime = field(default_factory=datetime.now)
    last_used_at: Optional[datetime] = None


@dataclass
class HistoryMemory:
    """Log of past interactions, applications submitted, and automation timelines."""
    id: str
    user_id: str
    event_type: str
    description: str
    timestamp: datetime = field(default_factory=datetime.now)
    metadata: Dict[str, Any] = field(default_factory=dict)

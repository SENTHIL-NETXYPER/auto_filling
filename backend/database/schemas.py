"""
schemas.py - Pydantic schemas for data validation and API request/response serialization.
"""
from datetime import datetime
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, ConfigDict, Field


class SkillBase(BaseModel):
    skill_name: str
    years: float = 0.0
    proficiency_level: str = "Intermediate"
    projects_used: List[str] = Field(default_factory=list)
    certificates: List[str] = Field(default_factory=list)


class SkillCreate(SkillBase):
    pass


class SkillResponse(SkillBase):
    id: str
    user_id: str
    model_config = ConfigDict(from_attributes=True)


class AnswerBase(BaseModel):
    category: str
    question: str
    answer: str
    approved: bool = True
    confidence: float = 100.0


class AnswerCreate(AnswerBase):
    pass


class AnswerResponse(AnswerBase):
    id: str
    user_id: str
    created_at: datetime
    last_used_at: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)


class ApplicationBase(BaseModel):
    company: str
    job_title: str
    job_url: str
    status: str = "Scanned"
    answers_used: Dict[str, Any] = Field(default_factory=dict)


class ApplicationCreate(ApplicationBase):
    pass


class ApplicationResponse(ApplicationBase):
    id: str
    user_id: str
    applied_at: datetime
    model_config = ConfigDict(from_attributes=True)


class UserBase(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    linkedin: Optional[str] = None
    github: Optional[str] = None
    portfolio: Optional[str] = None


class UserCreate(UserBase):
    id: str


class UserResponse(UserBase):
    id: str
    created_at: datetime
    skills: List[SkillResponse] = Field(default_factory=list)
    answers: List[AnswerResponse] = Field(default_factory=list)
    applications: List[ApplicationResponse] = Field(default_factory=list)
    model_config = ConfigDict(from_attributes=True)

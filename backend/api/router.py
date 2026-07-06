"""
router.py - Main API router aggregating all backend endpoints.
"""
from backend.api.resumes import get_resumes_router
from backend.api.memory import get_memory_router
from backend.api.dashboard import get_dashboard_router
from backend.api.chat import get_chat_router
from backend.api.applications import get_applications_router


def create_api_router():
    """Aggregate and configure all sub-routers for the JobPilot-AI backend."""
    # Placeholder for router initialization (e.g. FastAPI APIRouter)
    pass

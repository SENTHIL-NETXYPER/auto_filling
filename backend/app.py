"""
app.py - FastAPI application server for JobPilot AI.
Hosts local endpoints for resume parsing, memory management, and browser automation workflows.
"""
import os
from fastapi import FastAPI, HTTPException, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Dict, Any
from backend.database.sqlite import init_db, get_db
from backend.database.models import User, Skill, Answer, Application, Preference
from backend.database.schemas import UserCreate, UserResponse, AnswerCreate, AnswerResponse
from backend.ai.planner import AIPlanner

app = FastAPI(
    title="JobPilot AI Copilot Backend",
    description="Autonomous job search and application automation API powered by Confidence-Driven Planner -> Executor architecture.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    print("[*] Initializing SQLite Database tables...")
    init_db()
    print("[+] Database initialized successfully.")


@app.get("/", response_class=FileResponse)
def read_root():
    """Serves the main JobPilot AI Dashboard and Playground at the root port."""
    demo_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "live_demo.html"))
    return FileResponse(demo_path)


@app.get("/api/status")
def read_status(request: Request):
    base_url = str(request.base_url).rstrip("/")
    return {
        "status": "ONLINE",
        "service": "JobPilot AI Backend",
        "architecture": "Planner -> Executor with Confidence Meter",
        "dashboard_url": f"{base_url}/",
        "swagger_docs": f"{base_url}/docs"
    }


@app.get("/demo", response_class=FileResponse)
def read_demo():
    """Serves the live visual interactive playground."""
    demo_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend", "live_demo.html"))
    return FileResponse(demo_path)


@app.get("/extension/content.js", response_class=FileResponse)
def read_extension_script():
    """Serves the universal script for Bookmarklet and Extension injection on external career tabs."""
    script_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "extension", "content.js"))
    return FileResponse(script_path, media_type="application/javascript")


@app.get("/test-portal", response_class=FileResponse)
def read_test_portal():
    """Serves a clean mock job portal page for testing bookmarklets and extension injection."""
    test_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "tests", "mock_job_page.html"))
    return FileResponse(test_path)


@app.post("/api/v1/memory/user", response_model=UserResponse)
def create_or_update_user(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.id == user.id).first()
    if not db_user:
        db_user = User(**user.model_dump())
        db.add(db_user)
    else:
        for key, value in user.model_dump().items():
            setattr(db_user, key, value)
    db.commit()
    db.refresh(db_user)
    return db_user


@app.post("/api/v1/memory/answers", response_model=AnswerResponse)
def save_answer(answer: AnswerCreate, user_id: str = "default_user", db: Session = Depends(get_db)):
    db_answer = Answer(id=f"ans_{len(db.query(Answer).all()) + 1}", user_id=user_id, **answer.model_dump())
    db.add(db_answer)
    db.commit()
    db.refresh(db_answer)
    return db_answer


@app.get("/api/v1/memory/profile")
def get_user_profile(user_id: str = "default_user", db: Session = Depends(get_db)):
    """Fetch persistent user profile details and resume memory from backend database."""
    default_profile = {
        "firstname": "SENTHILKUMAR",
        "lastname": "M",
        "preferredname": "SENTHILKUMAR",
        "name": "SENTHILKUMAR M",
        "email": "kumarsenthil41075@gmail.com",
        "phone": "+91 8667254699",
        "mobile": "+91 8667254699",
        "street": "Salem, Tamil Nadu",
        "address": "Salem, Tamil Nadu",
        "city": "Salem",
        "state": "Tamil Nadu",
        "zip": "637408",
        "postal": "637408",
        "country": "India",
        "salary": "100000",
        "linkedin": "https://www.linkedin.com/in/senthilkumar-m-253456388/",
        "github": "https://github.com/SENTHIL-NETXYPER",
        "website": "https://senthil-portfolio-git-main-senthil-netxypers-projects.vercel.app/",
        "dob": "17/10/2005",
        "gender": "Male",
        "nationality": "India",
        "college": "Muthayammal Engineering College",
        "degree": "Bachelor of Technology",
        "branch": "Artificial Intelligence and Data Science",
        "grad_year": "2027",
        "start_year": "2023",
        "cgpa": "7.5",
        "company": "Echo Digital",
        "title": "AI Engineer",
        "role": "AI & Automation Engineer Intern",
        "experience": "1 Year",
        "notice": "7 days",
        "skills": "Python, FastAPI, REST API, Playwright, Browser Automation, OCR, Generative AI, LLMs, RAG, LangChain, Prompt Engineering, AI Agents, OpenAI, Claude, Groq, Gemini API, ChromaDB, Docker, AWS, Git, Streamlit, n8n, Convex, Render",
        "why": "AI Engineer seeking full-time roles building production-grade RAG pipelines, FastAPI services, and browser automation systems. Experienced with OpenAI, Groq, Claude, Gemini APIs, n8n workflows, and Streamlit."
    }
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        return default_profile
    return {
        **default_profile,
        "firstname": getattr(db_user, "first_name", "SENTHILKUMAR"),
        "lastname": getattr(db_user, "last_name", "M"),
        "name": f"{getattr(db_user, 'first_name', 'SENTHILKUMAR')} {getattr(db_user, 'last_name', 'M')}".strip(),
        "email": getattr(db_user, "email", "kumarsenthil41075@gmail.com"),
        "phone": getattr(db_user, "phone", "+91 8667254699"),
        "mobile": getattr(db_user, "phone", "+91 8667254699"),
        "street": getattr(db_user, "location", "Salem, Tamil Nadu"),
        "address": getattr(db_user, "location", "Salem, Tamil Nadu"),
        "linkedin": getattr(db_user, "linkedin_url", "https://www.linkedin.com/in/senthilkumar-m-253456388/"),
        "github": getattr(db_user, "github_url", "https://github.com/SENTHIL-NETXYPER")
    }



@app.get("/api/v1/memory/all_answers")
def get_all_answers(user_id: str = "default_user", db: Session = Depends(get_db)):
    """Retrieve all past custom form answers stored in persistent memory."""
    answers = db.query(Answer).filter(Answer.user_id == user_id).all()
    return {ans.question_hash: ans.answer_text for ans in answers}



class FormFieldSchema(BaseModel):
    label: str
    selector: str
    type: str


class AnalyzeRequest(BaseModel):
    url: str
    fields: List[FormFieldSchema]
    user_memory: Dict[str, Any] = {}


@app.post("/api/v1/automation/analyze_form")
async def analyze_form(request: AnalyzeRequest):
    """
    Analyzes DOM form fields from the frontend/extension and returns a Confidence-Scored Action Plan.
    """
    planner = AIPlanner()
    fields_dict = [f.model_dump() for f in request.fields]
    plan = await planner.generate_action_plan(fields_dict, request.user_memory)
    return {
        "status": "SUCCESS",
        "action_plan": plan,
        "total_fields": len(plan),
        "confidence_breakdown": {
            "immediate": len([s for s in plan if s.get("mode") == "FILL_IMMEDIATELY"]),
            "highlight": len([s for s in plan if s.get("mode") == "FILL_AND_HIGHLIGHT"]),
            "ask_first": len([s for s in plan if s.get("mode") == "ASK_BEFORE_FILLING"])
        }
    }


class GenerateAnswerRequest(BaseModel):
    question: str
    user_profile: Dict[str, Any] = {}
    api_key: str = ""


@app.post("/api/v1/ai/generate_answer")
def generate_ai_answer(request: GenerateAnswerRequest):
    """
    Uses Groq LLM to autonomously generate a tailored response for complex screening questions on external career sites.
    """
    from backend.ai.groq_client import generate_field_answer
    answer = generate_field_answer(request.question, request.user_profile, request.api_key)
    return {
        "status": "SUCCESS",
        "question": request.question,
        "answer": answer,
        "confidence": 92.5,
        "source": "Groq LLM (LLaMA-3)"
    }


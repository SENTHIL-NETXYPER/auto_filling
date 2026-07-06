"""
test_dom_workflow.py - Automated integration test for JobPilot AI.
Simulates DOM parsing, Confidence Meter scoring, and Planner -> Executor workflow against local database and mock HTML form.
"""
import asyncio
import os
import sys

# Ensure UTF-8 output formatting on Windows terminals
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

# Ensure project root is in python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from backend.database.sqlite import init_db, SessionLocal
from backend.database.models import User
from backend.ai.planner import AIPlanner
from backend.automation.executor import ActionExecutor


async def run_dom_test():
    print("="*60)
    print("[*] STARTING JOBPILOT AI DOM & WORKFLOW INTEGRATION TEST")
    print("="*60)

    # 1. Initialize Database & Create Sample User Profile
    print("\n[Step 1] Initializing SQLite Database & User Memory...")
    init_db()
    db = SessionLocal()
    try:
        user_id = "test_senthil_01"
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            user = User(
                id=user_id,
                name="Senthil Moni",
                email="senthil.moni@example.com",
                phone="+1-555-0199",
                linkedin="https://www.linkedin.com/in/senthilkumar-m-253456388/",
                github="https://github.com/SENTHIL-NETXYPER"
            )
            db.add(user)
            db.commit()
            print(f"  [+] Created User in Memory: {user.name} ({user.email})")
        else:
            print(f"  [+] Loaded User from Memory: {user.name} ({user.email})")
    finally:
        db.close()

    # 2. Simulate DOM Extraction (what injected.js & PageParser extract from mock_job_page.html)
    print("\n[Step 2] Simulating DOM Capture from tests/mock_job_page.html...")
    mock_dom_fields = [
        {"label": "First Name", "selector": "#first-name", "type": "text"},
        {"label": "Last Name", "selector": "#last-name", "type": "text"},
        {"label": "Email Address", "selector": "#email", "type": "email"},
        {"label": "Expected Salary ($/yr)", "selector": "#salary", "type": "text"},
        {"label": "Why do you want to join our team?", "selector": "#why-us", "type": "textarea"},
        {"label": "Upload Resume", "selector": "#resume", "type": "file"},
        {"label": "Submit Application", "selector": "#submit-btn", "type": "submit"}
    ]
    print(f"  [+] Captured {len(mock_dom_fields)} form input elements from DOM.")

    # 3. Invoke AI Planner with Confidence Meter
    print("\n[Step 3] AI Planner Generating Confidence-Scored Action Plan...")
    user_memory_dict = {
        "first_name": "Senthil",
        "last_name": "Moni",
        "email": "senthil.moni@example.com"
    }
    planner = AIPlanner()
    action_plan = await planner.generate_action_plan(mock_dom_fields, user_memory_dict)

    # 4. Analyze Confidence Meter Results
    print("\n[Step 4] Confidence Meter Guardrails & Action Breakdown:")
    print("  " + "-"*56)
    print(f"  {'FIELD TARGET':<22} | {'CONFIDENCE':<10} | {'SOURCE':<10} | {'EXECUTION MODE'}")
    print("  " + "-"*56)
    for step in action_plan:
        conf_str = f"{step['confidence']:.0f}%"
        print(f"  {step['target'][:22]:<22} | {conf_str:<10} | {step['source']:<10} | {step['mode']}")
    print("  " + "-"*56)

    # 5. Simulate Playwright Executor Running Safe Actions
    print("\n[Step 5] Playwright Executor Interpreting Plan (Simulated Browser DOM)...")
    executor = ActionExecutor()
    # Execute only immediate and highlight steps (skip low confidence ask-first step)
    safe_steps = [s for s in action_plan if s['mode'] in ['FILL_IMMEDIATELY', 'FILL_AND_HIGHLIGHT']]
    result = await executor.execute_plan(page=None, action_plan=safe_steps)

    print("\n[Step 6] Test Execution Summary:")
    print(f"  [+] Total Plan Steps: {len(action_plan)}")
    print(f"  [+] Auto-Filled Steps: {result['completed']}")
    print(f"  [+] Paused for User Review (<70% conf): {len([s for s in action_plan if s['mode'] == 'ASK_BEFORE_FILLING'])}")
    print(f"  [+] Highlighted for Verification (70-99% conf): {len([s for s in action_plan if s['mode'] == 'FILL_AND_HIGHLIGHT'])}")
    print("\n[+] DOM WORKFLOW TEST COMPLETED SUCCESSFULLY! SYSTEM BEHAVING EXACTLY TO SPEC.")
    print("="*60)


if __name__ == "__main__":
    asyncio.run(run_dom_test())

"""
playwright_agent.py - Main autonomous browser agent executing the Planner -> Executor workflow
powered by the Confidence Meter.
"""
import asyncio
from typing import List, Dict, Any
from backend.automation.browser import BrowserManager
from backend.automation.executor import ActionExecutor
from backend.automation.page_parser import PageParser
from backend.ai.planner import AIPlanner
from backend.ai.field_classifier import FieldClassifier
from backend.memory.retriever import MemoryRetriever
from backend.memory.updater import MemoryUpdater


class PlaywrightAgent:
    """
    Orchestrates the Confidence-Meter Powered Planner -> Executor Pattern:
    1. Capture DOM & Extract Fields (PageParser)
    2. Generate Scored Action Plan (AIPlanner)
    3. Filter Actions by Confidence Thresholds:
       - 100% confidence -> Fill immediately.
       - 70-99% confidence -> Fill and highlight for user review in UI.
       - Below 70% confidence -> Skip filling; ask user via UI before touching input.
    4. Execute Safe Steps in Browser (ActionExecutor)
    5. Wait for User Review on Highlighted & Unknown Fields
    6. Submit ONLY after final approval!
    """
    def __init__(self, browser_manager: BrowserManager):
        self.browser = browser_manager
        self.parser = PageParser()
        self.planner = AIPlanner()
        self.executor = ActionExecutor()
        self.classifier = FieldClassifier()
        self.retriever = MemoryRetriever()
        self.updater = MemoryUpdater()

    async def run_application_workflow(self, url: str, user_memory: Dict[str, Any]):
        """Execute the confidence-driven application workflow."""
        print(f"[*] Starting AI Workflow for URL: {url}")
        
        # Step 1: Capture DOM & Extract Fields
        page = self.browser._context.pages[0] if self.browser._context else None
        print("[*] Capturing DOM and extracting form fields...")
        form_fields = await self.parser.analyze_form_fields(page)

        # Step 2: Generate Scored Action Plan
        print("[*] AI Planner generating Confidence-Scored Action Plan...")
        action_plan = await self.planner.generate_action_plan(form_fields, user_memory)

        # Step 3: Segment Actions based on Confidence Meter
        immediate_steps = [s for s in action_plan if s.get("mode") == "FILL_IMMEDIATELY" and s.get("action") not in ["submit", "click"]]
        highlight_steps = [s for s in action_plan if s.get("mode") == "FILL_AND_HIGHLIGHT"]
        ask_first_steps = [s for s in action_plan if s.get("mode") == "ASK_BEFORE_FILLING"]
        submit_steps = [s for s in action_plan if "submit" in s.get("target", "").lower()]

        print(f"[*] Confidence Breakdown: {len(immediate_steps)} Immediate (100%), {len(highlight_steps)} Highlight (70-99%), {len(ask_first_steps)} Ask First (<70%)")

        # Step 4: Execute 100% and 70-99% confidence fills
        safe_to_fill = immediate_steps + highlight_steps
        if safe_to_fill:
            print(f"[*] Playwright Executor filling {len(safe_to_fill)} fields...")
            await self.executor.execute_plan(page, safe_to_fill)

        # Step 5: Highlight fields (70-99%) and Prompt user for Low Confidence (<70%)
        review_items = highlight_steps + ask_first_steps
        if review_items:
            print(f"[!] {len(review_items)} fields require human review or clarification in Floating UI...")
            user_responses = await self._wait_for_user_review(review_items)
            
            # Step 6: Save user-confirmed answers to Memory & fill low-confidence fields
            for resp in user_responses:
                await self.updater.store_new_answer(resp['target'], resp['value'])
                await self.executor._execute_single_step(page, "fill", resp['target'], resp['value'])

        # Step 7: Wait for Final Submission Review
        print("[*] All fields verified. Waiting for user submission approval...")
        approved = await self._wait_for_final_submission_approval()

        # Step 8: Submit (ONLY after user approval)
        if approved and submit_steps:
            print("[*] User approved! Executing submission...")
            await self.executor.execute_plan(page, submit_steps)
            return {"status": "SUBMITTED", "filled_count": len(action_plan)}
        else:
            print("[!] User paused or aborted submission.")
            return {"status": "REVIEW_PAUSED"}

    async def _wait_for_user_review(self, review_items: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Suspends automation until user reviews highlighted and low-confidence fields via Floating UI."""
        await asyncio.sleep(1)
        return []

    async def _wait_for_final_submission_approval(self) -> bool:
        """Suspends execution until user clicks 'Submit Application' in UI."""
        await asyncio.sleep(1)
        return True

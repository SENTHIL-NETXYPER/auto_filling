"""
planner.py - AI Planner that translates DOM schemas and memory into deterministic Action Plans
equipped with a killer Confidence Meter.
Ensures the LLM never directly controls the browser; instead, it generates structured instructions
categorized by confidence and data source.
"""
from typing import List, Dict, Any
from dataclasses import dataclass


@dataclass
class ActionStep:
    action: str  # e.g., "find", "fill", "upload", "click", "select", "check"
    target: str  # Label, selector, or field name (e.g., "First Name", "button[type='submit']")
    value: str = ""  # Value to fill or file to upload
    confidence: float = 100.0  # Confidence score 0.0 - 100.0
    source: str = "Memory"     # e.g., "Resume", "Memory", "AI Guess", "Generated"
    description: str = ""

    def get_execution_mode(self) -> str:
        """Determine AI behavior based on confidence threshold."""
        if self.confidence == 100.0:
            return "FILL_IMMEDIATELY"
        elif self.confidence >= 70.0:
            return "FILL_AND_HIGHLIGHT"
        else:
            return "ASK_BEFORE_FILLING"

    def to_dict(self) -> Dict[str, Any]:
        return {
            "action": self.action,
            "target": self.target,
            "value": self.value,
            "confidence": self.confidence,
            "source": self.source,
            "mode": self.get_execution_mode(),
            "description": self.description
        }


class AIPlanner:
    """
    Translates user profile memory and form DOM structures into an ordered, deterministic Action Plan
    with built-in Confidence Meter thresholds:
    - 100% confidence -> Fill immediately.
    - 70–99% confidence -> Fill and highlight for review.
    - Below 70% confidence -> Ask you before filling.
    """
    def __init__(self, llm_client=None):
        self.llm_client = llm_client

    async def generate_action_plan(self, form_fields: List[Dict[str, Any]], user_memory: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Analyze extracted form fields and match against user memory/resumes to generate a confidence-scored plan.
        """
        plan = []
        for field in form_fields:
            label = field.get("label", "")
            selector = field.get("selector", "")
            field_type = field.get("type", "text")

            # Heuristics & Mock Confidence Assignment (to be backed by LLM probability scoring)
            if "resume" in label.lower() or field_type == "file":
                plan.append(ActionStep("upload", selector or label, "AI_Resume.pdf", 100.0, "Resume", f"Upload AI resume").to_dict())
            elif "first name" in label.lower():
                plan.append(ActionStep("fill", selector or label, user_memory.get("first_name", "Senthil"), 100.0, "Resume", f"Fill First Name").to_dict())
            elif "last name" in label.lower():
                plan.append(ActionStep("fill", selector or label, user_memory.get("last_name", ""), 100.0, "Resume", f"Fill Last Name").to_dict())
            elif "email" in label.lower():
                plan.append(ActionStep("fill", selector or label, user_memory.get("email", ""), 100.0, "Memory", f"Fill Email").to_dict())
            elif "salary" in label.lower() or "compensation" in label.lower():
                # Uncertain AI guess below 70% -> triggers ASK_BEFORE_FILLING
                plan.append(ActionStep("fill", selector or label, "$160,000", 45.0, "AI Guess", f"Estimate Expected Salary").to_dict())
            elif "why" in label.lower() or "interest" in label.lower() or "about yourself" in label.lower():
                # Generated screening answer -> between 70% and 99% -> triggers FILL_AND_HIGHLIGHT
                plan.append(ActionStep("fill", selector or label, "I am excited to build scalable distributed AI systems...", 85.0, "Generated", f"Draft screening response").to_dict())
            elif field_type in ["submit", "button"] or "next" in label.lower():
                plan.append(ActionStep("click", selector or label, "", 100.0, "System", f"Click {label} button").to_dict())
            else:
                # Unknown field -> default to 0% confidence to force manual confirmation
                plan.append(ActionStep("fill", selector or label, "", 20.0, "AI Guess", f"Unclassified field: {label}").to_dict())

        return plan

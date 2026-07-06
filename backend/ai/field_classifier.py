"""
field_classifier.py - Uses LLM/heuristics to classify unknown form input fields and match with user data.
"""


class FieldClassifier:
    """Classifies DOM input elements into semantic categories (e.g. salary expectation, visa sponsorship, years of experience)."""
    def __init__(self):
        pass

    async def classify_field(self, field_metadata: dict) -> str:
        """Predict the semantic meaning and required data type of an application form field."""
        return "unknown"

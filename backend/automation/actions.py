"""
actions.py - Standard atomic browser actions (clicking, typing, file uploading).
"""


class BrowserActions:
    """Provides reliable, high-level interaction primitives for web elements."""
    @staticmethod
    async def click_element(page, selector: str):
        """Click an element with wait and retry heuristics."""
        pass

    @staticmethod
    async def fill_input(page, selector: str, text: str):
        """Clear and fill an input field with typing simulation."""
        pass

    @staticmethod
    async def upload_file(page, selector: str, file_path: str):
        """Attach a file to a file upload input element."""
        pass

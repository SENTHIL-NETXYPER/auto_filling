"""
selectors.py - Common job board CSS/XPath selectors and heuristics.
"""

JOB_BOARD_SELECTORS = {
    "linkedin": {
        "easy_apply_button": "button.jobs-apply-button",
        "submit_button": "button[aria-label='Submit application']",
        "modal_container": ".jobs-easy-apply-modal"
    },
    "indeed": {
        "apply_button": "#indeedApplyButton",
        "continue_button": "button.ia-continueButton"
    },
    "generic": {
        "file_input": "input[type='file']",
        "submit": "button[type='submit'], input[type='submit']",
        "text_input": "input[type='text'], input[type='email'], input[type='tel'], textarea"
    }
}

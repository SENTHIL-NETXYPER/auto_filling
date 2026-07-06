"""
groq_client.py - Real-Time AI Inference Engine using Groq LLaMA 3 / Mixtral API.
Generates tailored responses for complex screening questions, cover letters, and custom form fields
on external job boards and career portals.
"""
import os
import json
import urllib.request
import urllib.error
from typing import Dict, Any

DEFAULT_GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"


def generate_field_answer(question_label: str, user_profile: Dict[str, Any], api_key: str = DEFAULT_GROQ_API_KEY) -> str:
    """
    Calls Groq ultra-fast API to generate a concise, tailored answer for any unknown/extra screening question.
    """
    if not api_key:
        api_key = os.getenv("GROQ_API_KEY", "")

    profile_summary = "\n".join([f"- {k}: {v}" for k, v in user_profile.items() if v])
    
    prompt = f"""You are JobPilot AI, an elite career copilot helping a candidate auto-fill an application form.
Here is the candidate's profile and background:
{profile_summary}

The job application form has asked this screening question / field:
"{question_label}"

Write a compelling, professional, and direct answer to fill into this form box on behalf of the candidate.
IMPORTANT: Return ONLY the exact response string to be pasted into the input field. Do NOT include quotes, bullet points, introductory phrasing (like "Here is your answer:"), or meta-commentary."""

    payload = {
        "model": "llama3-8b-8192",
        "messages": [
            {
                "role": "system",
                "content": "You are a direct, professional job application assistant. Output only the exact form fill text."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0.6,
        "max_tokens": 250
    }

    try:
        req = urllib.request.Request(
            GROQ_API_URL,
            data=json.dumps(payload).encode('utf-8'),
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json"
            },
            method="POST"
        )
        with urllib.request.urlopen(req, timeout=10) as response:
            result = json.loads(response.read().decode('utf-8'))
            answer = result["choices"][0]["message"]["content"].strip()
            # Strip quotes if the model wrapped its response
            if (answer.startswith('"') and answer.endswith('"')) or (answer.startswith("'") and answer.endswith("'")):
                answer = answer[1:-1].strip()
            return answer
    except Exception as e:
        print(f"[!] Groq API Inference Error: {str(e)}")
        # Fallback intelligent answer based on profile
        why_default = user_profile.get("why", "I am excited about this role and confident that my skills and technical experience align exceptionally well with your engineering objectives.")
        return why_default

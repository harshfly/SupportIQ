"""
gemini_service.py — Google Gemini AI provider for SupportIQ ticket triage.

Uses gemini-2.0-flash (free tier) via the google-generativeai SDK.
Shares the same system prompt and JSON schema as the Groq provider
so outputs are drop-in compatible.
"""

import os
import json
import re
import logging
from typing import Dict, Any, Optional
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("supportiq.gemini_service")

GEMINI_MODEL = "gemini-2.5-flash"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()

# Lazy client
_gemini_model = None


def get_gemini_model():
    """Returns a configured Gemini GenerativeModel, or None if no key."""
    global _gemini_model
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if key and key != "your_key_here":
        try:
            import google.generativeai as genai
            if _gemini_model is None:
                genai.configure(api_key=key)
                _gemini_model = genai.GenerativeModel(
                    model_name=GEMINI_MODEL,
                    generation_config={
                        "temperature": 0.2,
                        "max_output_tokens": 300,
                        "response_mime_type": "application/json",
                    },
                )
            return _gemini_model
        except Exception as e:
            logger.warning(f"Failed to initialize Gemini client: {e}")
            return None
    return None


# ── Shared system prompt (identical to Groq) ─────────────────────────────

SYSTEM_PROMPT = """You are an expert customer support triage assistant for SupportIQ.
Given a customer ticket, analyze it carefully and return ONLY valid, parseable JSON with this exact schema:
{
  "category": "Billing" | "Technical" | "Account" | "Security" | "General" | "Feature Request",
  "priority": "Low" | "Medium" | "High" | "Urgent",
  "confidence": "High" | "Medium" | "Low",
  "sentiment": "Frustrated" | "Concerned" | "Neutral" | "Inquisitive" | "Positive",
  "suggested_response": "a short, empathetic, professional draft reply (3-4 sentences addressing the customer by acknowledging their issue and outlining clear next steps)",
  "reasoning": "one crisp sentence explaining why this priority level was chosen",
  "estimated_resolution_time": "Under 1 hour" | "Under 4 hours" | "Within 24 hours" | "2-3 business days",
  "tags": ["short", "keywords"]
}

Strict priority rules:
- Priority is URGENT if there is security compromise, account takeover, unauthorized access, severe financial dispute/double charge with high anger, or critical production outage.
- Priority is HIGH if there is a payment failure, service degradation, or recurring unresolved issue.
- Priority is MEDIUM for standard account changes, moderate bugs with workarounds, or general inquiries requiring research.
- Priority is LOW for simple 'how-to' questions, feedback, or minor non-blocking feature requests.

Never include markdown backticks like ```json or any preamble/postscript text. Output raw JSON only.
"""


def _clean_gemini_json(raw: str) -> str:
    """Strip any markdown fences or preamble text from Gemini output."""
    raw = raw.strip()
    if raw.startswith("```"):
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)
    match = re.search(r"(\{.*\})", raw, re.DOTALL)
    if match:
        raw = match.group(1)
    return raw.strip()


def analyze_with_gemini(ticket_text: str) -> Optional[Dict[str, Any]]:
    """
    Analyze a ticket using Google Gemini.
    Returns parsed dict with source='gemini', or None on failure.
    """
    model = get_gemini_model()
    if not model:
        return None

    try:
        logger.info(f"Dispatching ticket to Gemini API ({GEMINI_MODEL})...")
        response = model.generate_content(
            f"{SYSTEM_PROMPT}\n\nCustomer Ticket:\n\n{ticket_text}"
        )

        raw_content = response.text or ""
        cleaned = _clean_gemini_json(raw_content)
        data = json.loads(cleaned)
        data["source"] = "gemini"
        logger.info("Gemini analysis completed successfully.")
        return data

    except Exception as e:
        logger.warning(f"Gemini API call failed: {e}")
        return None

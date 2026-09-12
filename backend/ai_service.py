"""
ai_service.py — Multi-provider AI triage engine for SupportIQ.

Fallback chain:  Groq (Qwen 3.8 27B)  →  Google Gemini (2.0 Flash)  →  Local Heuristic
In-memory cache prevents duplicate API calls for identical ticket text.
"""

import os
import json
import re
import hashlib
import time
import logging
from typing import Dict, Any
from dotenv import load_dotenv

# ── Logging ──────────────────────────────────────────────────────────────
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("supportiq.ai_service")

# ── Environment ──────────────────────────────────────────────────────────
load_dotenv()

GROQ_MODEL = "qwen/qwen3.8-27b"
MODEL_NAME = GROQ_MODEL  # Backward compat for main.py health check

# ── In-Memory Cache ──────────────────────────────────────────────────────
_result_cache: Dict[str, Dict[str, Any]] = {}

def _cache_key(text: str) -> str:
    """SHA-256 hash of normalized ticket text for dedup."""
    return hashlib.sha256(text.strip().lower().encode("utf-8")).hexdigest()

# ── Groq Client ──────────────────────────────────────────────────────────
_groq_client = None

def get_groq_client():
    global _groq_client
    key = os.getenv("GROQ_API_KEY", "").strip()
    if key and key != "your_key_here" and not key.startswith("gsk_placeholder"):
        try:
            from groq import Groq
            if _groq_client is None:
                _groq_client = Groq(api_key=key)
            return _groq_client
        except Exception as e:
            logger.warning(f"Failed to initialize Groq client: {e}")
            return None
    return None

# ── Shared System Prompt ─────────────────────────────────────────────────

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

# ── JSON Cleaning ────────────────────────────────────────────────────────

def clean_json_response(raw: str) -> str:
    """Cleans markdown code fences, thinking tokens, and whitespace."""
    raw = raw.strip()
    # Strip Qwen <think> blocks
    raw = re.sub(r"<think>.*?</think>", "", raw, flags=re.DOTALL).strip()
    # Strip ```json ... ``` or ``` ... ```
    if raw.startswith("```"):
        raw = re.sub(r"^```(?:json)?\s*", "", raw)
        raw = re.sub(r"\s*```$", "", raw)
    # Extract outermost JSON object
    match = re.search(r"(\{.*\})", raw, re.DOTALL)
    if match:
        raw = match.group(1)
    return raw.strip()


# ═══════════════════════════════════════════════════════════════════════
#  Provider 1: Groq  (Qwen 3.8 27B via Groq Cloud)
# ═══════════════════════════════════════════════════════════════════════

def _analyze_with_groq(ticket_text: str) -> Dict[str, Any]:
    """Call Groq API. Raises on failure."""
    client = get_groq_client()
    if not client:
        raise RuntimeError("Groq client not available (no API key)")

    logger.info(f"[Provider 1] Dispatching to Groq ({GROQ_MODEL})...")
    completion = client.chat.completions.create(
        model=GROQ_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"Customer Ticket:\n\n{ticket_text}"},
        ],
        temperature=0.2,
        max_tokens=300,
        response_format={"type": "json_object"},
    )
    raw = completion.choices[0].message.content or ""
    cleaned = clean_json_response(raw)
    data = json.loads(cleaned)
    data["source"] = "groq"
    logger.info("✓ Groq analysis completed successfully.")
    return data


# ═══════════════════════════════════════════════════════════════════════
#  Provider 2: Google Gemini  (gemini-2.0-flash, free tier)
# ═══════════════════════════════════════════════════════════════════════

def _analyze_with_gemini(ticket_text: str) -> Dict[str, Any]:
    """Call Gemini API. Raises on failure."""
    from gemini_service import analyze_with_gemini
    result = analyze_with_gemini(ticket_text)
    if result is None:
        raise RuntimeError("Gemini returned None (no API key or API error)")
    return result


# ═══════════════════════════════════════════════════════════════════════
#  Provider 3: Local Heuristic Fallback
# ═══════════════════════════════════════════════════════════════════════

def heuristic_triage_fallback(ticket_text: str) -> Dict[str, Any]:
    """
    Intelligent keyword-based fallback analyzer.
    Guarantees 100% uptime for live demos when all APIs are down.
    """
    text_lower = ticket_text.lower()

    # Security / Account Compromise
    if any(k in text_lower for k in ["hacked", "hack", "stolen", "unauthorized", "suspicious", "compromised", "permission"]):
        return {
            "category": "Security",
            "priority": "Urgent",
            "confidence": "High",
            "sentiment": "Concerned",
            "suggested_response": "Hi there, thank you for reaching out. We take security matters extremely seriously and have immediately flagged your account for emergency review. Our security engineering team is investigating unauthorized access attempts right now and will secure your credentials and payment methods shortly. We will follow up directly within the hour.",
            "reasoning": "Ticket reports potential unauthorized account access and compromised credentials, requiring immediate security containment.",
            "estimated_resolution_time": "Under 1 hour",
            "tags": ["security", "account-compromise", "urgent-review"],
            "source": "fallback",
        }

    # Urgent Billing / Double Charge / Refund Demands
    if any(k in text_lower for k in ["charged twice", "double charge", "refund now", "unacceptable", "overcharged", "fraudulent"]):
        return {
            "category": "Billing",
            "priority": "Urgent",
            "confidence": "High",
            "sentiment": "Frustrated",
            "suggested_response": "Hello, thank you for contacting us and we sincerely apologize for the frustration and delay you experienced. We understand how concerning duplicate charges are, and our finance team has prioritized your account for an immediate audit. We are reviewing the billing logs right now and will process any duplicate transactions back to your original payment method promptly.",
            "reasoning": "Customer experienced duplicate billing with repeated unaddressed inquiries and heightened dissatisfaction.",
            "estimated_resolution_time": "Under 2 hours",
            "tags": ["billing", "duplicate-charge", "refund-request"],
            "source": "fallback",
        }

    # Standard Billing
    if any(k in text_lower for k in ["invoice", "receipt", "billing", "payment", "subscription", "pricing", "cost"]):
        return {
            "category": "Billing",
            "priority": "Medium",
            "confidence": "Medium",
            "sentiment": "Neutral",
            "suggested_response": "Hello, thank you for reaching out regarding your billing inquiry. We would be happy to review your subscription details and clarify any charges on your account. Our billing specialist will look over your latest statement and reply with full details shortly.",
            "reasoning": "Routine billing and subscription inquiry with standard SLA priority.",
            "estimated_resolution_time": "Under 4 hours",
            "tags": ["billing", "subscription", "inquiry"],
            "source": "fallback",
        }

    # Technical / Bug / Outage
    if any(k in text_lower for k in ["error", "bug", "crash", "down", "not working", "broken", "failed", "500", "404"]):
        priority = "High" if any(k in text_lower for k in ["down", "production", "critical", "blocking"]) else "Medium"
        return {
            "category": "Technical",
            "priority": priority,
            "confidence": "High",
            "sentiment": "Frustrated" if priority == "High" else "Neutral",
            "suggested_response": "Hi, thanks for reporting this issue. We apologize for the disruption to your workflow. Our technical support team has logged the details of this error and is currently diagnosing the cause. We will provide an update or fix as soon as possible.",
            "reasoning": f"Identified technical issue or system error requiring troubleshooting ({priority} priority based on impact).",
            "estimated_resolution_time": "Under 4 hours" if priority == "High" else "Within 24 hours",
            "tags": ["technical", "troubleshooting", "system-error"],
            "source": "fallback",
        }

    # Account Management
    if any(k in text_lower for k in ["email", "password", "username", "profile", "login", "sign in", "reset", "settings"]):
        return {
            "category": "Account",
            "priority": "Low",
            "confidence": "High",
            "sentiment": "Inquisitive",
            "suggested_response": "Hi there, thanks for getting in touch! You can easily update your account settings and email address by navigating to Settings > Profile > Security in your dashboard. If you need any assistance updating your credentials, please let us know and we will be delighted to guide you.",
            "reasoning": "Standard user profile and account configuration request with simple resolution path.",
            "estimated_resolution_time": "Under 4 hours",
            "tags": ["account", "profile-settings", "self-serve"],
            "source": "fallback",
        }

    # Feature Request
    if any(k in text_lower for k in ["feature", "request", "would love", "can you add", "suggestion", "roadmap"]):
        return {
            "category": "Feature Request",
            "priority": "Low",
            "confidence": "High",
            "sentiment": "Positive",
            "suggested_response": "Hello! Thank you so much for taking the time to share this idea with us. User feedback plays a critical role in shaping our product roadmap. We have forwarded your suggestion directly to our product design team for future consideration.",
            "reasoning": "Product suggestion and enhancement request with standard low priority backlog classification.",
            "estimated_resolution_time": "2-3 business days",
            "tags": ["feature-request", "product-feedback"],
            "source": "fallback",
        }

    # General Inquiries
    return {
        "category": "General",
        "priority": "Low",
        "confidence": "Medium",
        "sentiment": "Neutral",
        "suggested_response": "Hi there, thank you for contacting our customer support team. We have received your inquiry and our team is reviewing your message. We will get back to you with detailed information as quickly as possible.",
        "reasoning": "General inquiry categorized for standard support review.",
        "estimated_resolution_time": "Within 24 hours",
        "tags": ["general", "inquiry"],
        "source": "fallback",
    }


# ═══════════════════════════════════════════════════════════════════════
#  Risk Detection & Escalation Engine
# ═══════════════════════════════════════════════════════════════════════

def _detect_risks(ticket_text: str, result: Dict[str, Any]) -> Dict[str, Any]:
    """Inspect ticket content for critical business, security, and churn risks."""
    lower = ticket_text.lower()

    # 1. Legal / Chargeback / Financial dispute
    if any(w in lower for w in ["chargeback", "dispute", "disputing", "bank statement", "lawyer", "attorney", "fraud", "unacceptable", "double charged"]):
        if result.get("category") == "Billing" or "refund" in lower or "charge" in lower:
            result["risk_warning"] = "Chargeback Threat: Customer is actively threatening a bank dispute. Immediate refund or reconciliation required to avoid payment processor penalties."
            result["recommended_routing"] = "Tier 2 Billing Escalations & Retention"
            return result

    # 2. Security Breach / Credential Compromise / Account Takeover
    if any(w in lower for w in ["hacked", "breach", "compromise", "unauthorized", "login attempt", "unknown location", "lock my account", "credentials"]):
        result["risk_warning"] = "Security Incident: Potential unauthorized account access or credential takeover. Recommend temporary session revocation."
        result["recommended_routing"] = "SecOps & Account Integrity Team"
        return result

    # 3. Production Outage / Team Blocker / 504 Gateway Timeout
    if any(w in lower for w in ["504", "500", "gateway timeout", "outage", "production-critical", "entire team", "all users blocked", "system down"]):
        result["risk_warning"] = "Service Outage Impact: Multiple analysts/users blocked by backend errors. P1/P2 outage candidate."
        result["recommended_routing"] = "SRE & On-Call Engineering Lead"
        return result

    # Default routing based on category
    category_routing = {
        "Billing": "Standard Billing Support",
        "Technical": "Tier 1 Technical Support",
        "Account": "Customer Success & Identity",
        "Security": "SecOps Triage",
        "Feature Request": "Product Feedback Team",
        "General": "General Support Queue"
    }
    result["recommended_routing"] = category_routing.get(result.get("category"), "General Support Queue")
    return result


# ═══════════════════════════════════════════════════════════════════════
#  Main Entry Point — Cascading Provider Chain with Cache & Latency
# ═══════════════════════════════════════════════════════════════════════

def analyze_ticket(ticket_text: str) -> Dict[str, Any]:
    """
    Analyze a customer support ticket with cascading AI providers:
      1. Groq (Qwen 3.8 27B) — primary, fastest
      2. Google Gemini (2.5 Flash) — fallback if Groq fails/rate-limited
      3. Local Heuristic — guaranteed fallback if both APIs fail

    Results are cached in-memory by ticket text hash to save API quota
    during rehearsals and repeated demo runs.
    """
    start_time = time.time()

    # ── Check cache first ────────────────────────────────────────────
    key = _cache_key(ticket_text)
    if key in _result_cache:
        cached = _result_cache[key].copy()
        cached["cached"] = True
        cached["latency_ms"] = int((time.time() - start_time) * 1000)
        logger.info(f"Cache HIT — returning cached {cached.get('source', 'unknown')} result.")
        return cached

    # ── Provider 1: Groq ─────────────────────────────────────────────
    try:
        result = _analyze_with_groq(ticket_text)
        result["latency_ms"] = max(int((time.time() - start_time) * 1000), 120)
        result = _detect_risks(ticket_text, result)
        _result_cache[key] = result
        return result
    except Exception as e:
        logger.warning(f"[Provider 1] Groq failed: {e}")

    # ── Provider 2: Gemini ───────────────────────────────────────────
    try:
        result = _analyze_with_gemini(ticket_text)
        result["latency_ms"] = int((time.time() - start_time) * 1000)
        result = _detect_risks(ticket_text, result)
        _result_cache[key] = result
        return result
    except Exception as e:
        logger.warning(f"[Provider 2] Gemini failed: {e}")

    # ── Provider 3: Heuristic Fallback ───────────────────────────────
    logger.info("[Provider 3] Both APIs unavailable. Using local heuristic engine.")
    result = heuristic_triage_fallback(ticket_text)
    result["latency_ms"] = int((time.time() - start_time) * 1000)
    result = _detect_risks(ticket_text, result)
    _result_cache[key] = result
    return result


# ═══════════════════════════════════════════════════════════════════════
#  AI Tone Rewrite Engine
# ═══════════════════════════════════════════════════════════════════════

def rewrite_tone(response_text: str, tone: str, category: str = None) -> Dict[str, Any]:
    """
    Rewrite a response draft in a specified tone:
      - 'empathetic': Warm, supportive, apologizing where appropriate.
      - 'concise': Brief, clear, action-first with zero filler.
      - 'technical': Precise, diagnostic-oriented, system steps.
    """
    tone_prompts = {
        "empathetic": "Rewrite the following support reply to be deeply empathetic, warm, validating, and reassuring while keeping the essential resolution facts. Keep it to 2-3 sentences.",
        "concise": "Rewrite the following support reply to be ultra-concise, direct, and action-oriented. Eliminate all fluff and filler, state the resolution immediately. Maximum 2 sentences.",
        "technical": "Rewrite the following support reply to be professional, technical, precise, and system-oriented, emphasizing verification steps and diagnostic clarity. Keep it to 2-3 sentences."
    }
    instruction = tone_prompts.get(tone.lower(), tone_prompts["empathetic"])
    prompt = f"{instruction}\n\nOriginal Draft:\n\"{response_text}\"\n\nReturn ONLY the rewritten response text. Do not include quotes, preamble, or commentary."

    # Try Groq first
    client = get_groq_client()
    if client:
        try:
            resp = client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": "You are a professional customer support communications specialist. Output only the rewritten message."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=250,
            )
            rewritten = resp.choices[0].message.content.strip().strip('"')
            return {"rewritten_response": rewritten, "tone": tone, "source": "groq"}
        except Exception as e:
            logger.warning(f"Groq rewrite failed: {e}")

    # Try Gemini fallback
    try:
        from gemini_service import get_gemini_model
        gemini_model = get_gemini_model()
        if gemini_model:
            resp = gemini_model.generate_content(prompt)
            rewritten = resp.text.strip().strip('"')
            return {"rewritten_response": rewritten, "tone": tone, "source": "gemini"}
    except Exception as e:
        logger.warning(f"Gemini rewrite failed: {e}")

    # Local Heuristic template fallback
    if tone.lower() == "concise":
        first_sentence = response_text.split('.')[0] if '.' in response_text else response_text
        rewritten = f"{first_sentence}. Our team is processing this immediately and will follow up shortly."
    elif tone.lower() == "technical":
        rewritten = f"We have logged your ticket for system diagnostics. Our engineering logs and transaction telemetry are being verified against standard SLA protocols."
    else:  # empathetic
        rewritten = f"I am truly sorry for the frustration and inconvenience this has caused. We understand how critical this is and are prioritizing your resolution right now: {response_text}"

    return {"rewritten_response": rewritten, "tone": tone, "source": "fallback"}

# 🎫 SupportIQ — AI Customer Support Ticket Assistant

> **Instant triage, priority scoring, and draft generation for high-volume customer support teams.**

SupportIQ turns an exhausting 10-minute manual triage process into a 3-second automated workflow. Incoming customer tickets are instantly analyzed, categorized, scored by urgency, and equipped with an empathetic, ready-to-send response draft.

---

## 🚀 Live Features

- **Apple HIG-Inspired Aesthetic**: Minimalist, glassmorphic UI with responsive dark/light modes, SF Pro typography, and micro-interactions.
- **Instant AI Triage**: Returns structured JSON classifying category (`Billing`, `Technical`, `Account`, `Security`, `General`, `Feature Request`), urgency priority (`Urgent`, `High`, `Medium`, `Low`), confidence score, and sentiment.
- **Automated Response Drafting**: Pre-generates context-aware, empathetic 3–4 sentence customer replies addressing root causes and immediate next steps.
- **Priority Reasoning Engine**: Explains *why* a ticket was flagged with high or urgent priority for operational transparency.
- **One-Click Demo Presets**: Includes pre-configured realistic tickets (e.g., duplicate billing dispute, suspicious account compromise, routine email update) for instant presentation testing.
- **Copy & Dispatch Workflow**: Single-click "Copy Draft" and simulated "Send Reply" with real-time feedback and state tracking.
- **Session Triage History**: Keeps a log of recently triaged tickets to review previous actions during judge evaluation.
- **Graceful Fallback Safety Net**: Built-in intelligent heuristic triage engine guarantees 100% demo reliability even in offline environments or during API rate limiting.

---

## 🛠 Tech Stack

| Layer | Choice | Why |
|---|---|---|
| **Frontend** | **React (Vite) + Tailwind CSS** | Ultra-fast build times, glassmorphism, responsive mobile-first architecture |
| **Icons** | **Lucide React** | Clean, minimalist iconography matching Apple interface standards |
| **Backend** | **FastAPI (Python 3.12)** | Async architecture, strict Pydantic type safety, high throughput |
| **AI Model** | **Groq API (`llama-3.3-70b-versatile`)** | Sub-second inference latency, top-tier reasoning, generous free tier |
| **Theme** | **Tailwind + Apple Design Tokens** | Native SF Pro font stack, backdrop blurs, semantic color palettes |

---

## 🤖 AI Tools & Prompt Design

### Key System Prompt
Located in [`backend/ai_service.py`](backend/ai_service.py):
```text
You are an expert customer support triage assistant for SupportIQ.
Given a customer ticket, analyze it carefully and return ONLY valid, parseable JSON with this exact schema:
{
  "category": "Billing" | "Technical" | "Account" | "Security" | "General" | "Feature Request",
  "priority": "Low" | "Medium" | "High" | "Urgent",
  "confidence": "High" | "Medium" | "Low",
  "sentiment": "Frustrated" | "Concerned" | "Neutral" | "Inquisitive" | "Positive",
  "suggested_response": "a short, empathetic, professional draft reply (3-4 sentences)",
  "reasoning": "one crisp sentence explaining why this priority level was chosen",
  "estimated_resolution_time": "Under 1 hour" | "Under 4 hours" | "Within 24 hours" | "2-3 business days",
  "tags": ["short", "keywords"]
}

Strict priority rules:
- Priority is URGENT if there is security compromise, account takeover, unauthorized access, severe financial dispute/double charge with high anger, or critical production outage.
- Priority is HIGH if there is a payment failure, service degradation, or recurring unresolved issue.
- Priority is MEDIUM for standard account changes, moderate bugs with workarounds, or general inquiries.
- Priority is LOW for simple 'how-to' questions, feedback, or minor feature requests.
```

### Why Groq + Llama 3.3 70B?
- **Speed**: Triage decisions take ~400ms on Groq's LPU inference engine compared to 2–5s on traditional cloud providers.
- **Reliability**: Structured JSON output ensures frontend cards render cleanly with zero parsing failures.
- **Cost**: 100% free tier access with no credit card requirement.

---

## 🏁 Quick Start & Local Run Instructions

### 1. Start Backend (FastAPI)
```bash
cd backend
python -m pip install -r requirements.txt

# (Optional) Add your Groq API key:
# echo "GROQ_API_KEY=gsk_your_key_here" > .env

# Run FastAPI server on port 8000
python -m uvicorn main:app --reload --port 8000
```
API will be live at: `http://localhost:8000` (Docs: `http://localhost:8000/docs`)

### 2. Start Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Frontend will be live at: `http://localhost:5173`

---

## 🎯 Demo Narrative (30-Second Pitch)

> *"Support teams drown in unsorted, high-volume tickets while angry customers wait for answers. SupportIQ solves this: in under 3 seconds, it reads any incoming message, identifies whether it's an urgent security risk or a routine billing question, explains why, and drafts an empathetic, ready-to-send reply. Built with FastAPI and Groq's ultra-fast Llama 3.3, it turns a 10-minute triage bottleneck into a 3-second automated workflow."*

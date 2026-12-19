# 🎫 SupportIQ — AI Customer Support Ticket Assistant

> **Instant triage, priority scoring, risk escalation, and draft generation for high-volume customer support teams.**

[![Judges Evaluation Guide](https://img.shields.io/badge/🏆_Judges_Evaluation_Guide-Read_Here-blue?style=for-the-badge)](./JUDGES_EVALUATION_GUIDE.md)

👉 **Judges & Evaluators**: Please read [**JUDGES_EVALUATION_GUIDE.md**](./JUDGES_EVALUATION_GUIDE.md) for architecture diagrams, rubric alignment, and a 5-minute step-by-step interactive test script.

SupportIQ turns an exhausting 10-minute manual triage process into a sub-200ms automated workflow. Incoming customer tickets are instantly analyzed, categorized, scored by urgency, screened for critical security/financial risks, and equipped with a tone-adjustable response draft.

---

## 🚀 Live Features

- **Apple HIG-Inspired Aesthetic**: Minimalist, glassmorphic UI with light mode by default, dark mode toggle, SF Pro typography, and micro-interactions.
- **AI Triage Cascade**: Multi-provider resilience across **Groq API** (`qwen/qwen3.8-27b`), **Google Gemini** (`gemini-2.5-flash`), and an **offline deterministic heuristic engine** with in-memory caching.
- **Smart Escalation & High-Risk Alert Banner**: Automatically flags chargeback threats, regulatory deadlines (GDPR), account compromises, and 504 server outages with tier routing recommendations and 1-click lead escalation.
- **Dynamic AI Tone Adjuster**: One-click live response rewriting across `🤝 Empathetic`, `⚡ Concise`, and `🛠️ Technical` tones.
- **Live Triage Analytics & ROI Drawer**: Slide-over drawer tracking real-time hours saved, rolling millisecond latency telemetry, priority distribution, and cascade health status.
- **Interactive "+ New Ticket" Creator Modal**: Test any custom ticket scenario live or choose from 4 pre-built templates.
- **15 Enterprise Support Scenarios**: Pre-loaded inbox covering billing, security compromises, Okta SAML cert mismatches, Shopify webhooks, and MFA lockouts.
- **Full Master-Detail Mobile Responsiveness**: Seamless sliding view transitions on smartphones, tablets, and desktop displays.
- **Copy & Dispatch Workflow**: Single-click "Copy Draft" and simulated "Send Reply" with real-time feedback and state tracking.

---

## 🛠 Tech Stack

| Layer | Choice | Why |
|---|---|---|
| **Frontend** | **React (Vite) + Tailwind CSS** | Ultra-fast build times, glassmorphism, responsive mobile-first architecture |
| **Icons** | **Lucide React** | Clean, minimalist iconography matching Apple interface standards |
| **Backend** | **FastAPI (Python 3.12)** | Async architecture, strict Pydantic type safety, high throughput |
| **AI Models** | **Groq-hosted Qwen 3.8 27B + Google Gemini 2.5 Flash** | Primary and fallback LLM providers for ticket analysis and response rewriting |
| **Theme** | **Tailwind + Apple Design Tokens** | Native SF Pro font stack, backdrop blurs, semantic color palettes |

---

## 💼 Technical Highlights

- Built an **AI-powered customer support ticket triage** application that classifies ticket category, priority, sentiment, and risk, then generates a suggested response.
- Integrated **Groq-hosted Qwen** and **Google Gemini** with a provider fallback chain and a deterministic, keyword-based local fallback.
- Used **prompt engineering** and structured JSON output to produce consistent ticket analysis, including reasoning, tags, and estimated resolution time.
- Added **SHA-256-keyed in-memory caching** to reuse results for repeated ticket text and reduce duplicate model API calls.
- Built a **standalone retrieval-augmented generation (RAG)** endpoint using BM25 lexical search over repository documentation and Groq-grounded answers with source citations; it is separate from ticket triage.
- Developed **FastAPI REST APIs** with Pydantic response models and a **React, JavaScript, Vite, and Tailwind CSS** frontend.
- Implemented AI-assisted response tone rewriting for empathetic, concise, and technical replies.

---

## 📚 Standalone RAG Knowledge API

The knowledge-answer endpoint is a separate feature and does not change the ticket-triage flow. It ranks curated documentation snippets derived from the repository README and judges guide with BM25, passes the top matches to Groq-hosted Qwen, and returns a grounded answer with source references. If retrieval finds no relevant snippets, it returns that result without calling the LLM. Update `backend/knowledge_base.py` to add or edit indexed knowledge.

Set `GROQ_API_KEY` in `backend/.env`, start the backend, then ask a question:

```bash
curl -X POST http://localhost:8000/api/knowledge/answer \
  -H "Content-Type: application/json" \
  -d '{"question":"Which AI providers does SupportIQ use?"}'
```

The response contains the answer, provider/model, and the retrieved documentation sources. This implementation uses lexical BM25 retrieval; it does not use embeddings or a vector database.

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

### Provider Cascade and Output Design
- **Primary provider**: Groq-hosted Qwen (`qwen/qwen3.8-27b`) analyzes tickets and rewrites responses.
- **Fallbacks**: Google Gemini (`gemini-2.5-flash`) is tried when Groq is unavailable; a local keyword-based heuristic keeps ticket triage available when both providers fail.
- **Structured output**: Prompts request a defined JSON shape, and FastAPI response models provide typed API responses.
- **Caching**: Normalized ticket text is hashed with SHA-256 for in-memory result caching.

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

> *"Support teams drown in unsorted, high-volume tickets while angry customers wait for answers. SupportIQ solves this: in under 3 seconds, it reads any incoming message, identifies whether it's an urgent security risk or a routine billing question, explains why, and drafts an empathetic, ready-to-send reply. Built with FastAPI and Groq-hosted Qwen 3.8 27B, it turns a 10-minute triage bottleneck into a 3-second automated workflow."*

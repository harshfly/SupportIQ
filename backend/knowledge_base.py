"""Curated snippets derived from repository documentation for the standalone RAG API."""

KNOWLEDGE_CHUNKS = [
    {
        "id": "overview",
        "title": "SupportIQ overview",
        "source": "README.md (project overview)",
        "text": (
            "SupportIQ is an AI customer support ticket assistant. It analyzes incoming "
            "tickets, categorizes them, scores urgency, screens for security and financial "
            "risks, and drafts a response. The application includes an interactive inbox, "
            "sample support scenarios, analytics, and a response tone adjuster."
        ),
    },
    {
        "id": "triage-output",
        "title": "Ticket triage fields",
        "source": "README.md#ai-tools-prompt-design",
        "text": (
            "Ticket analysis produces a category, priority, confidence, sentiment, suggested "
            "response, reasoning, estimated resolution time, and tags. Categories include "
            "Billing, Technical, Account, Security, General, and Feature Request. Priorities "
            "are Low, Medium, High, and Urgent."
        ),
    },
    {
        "id": "provider-cascade",
        "title": "AI providers and fallback",
        "source": "README.md#provider-cascade-and-output-design",
        "text": (
            "Ticket triage uses Groq-hosted Qwen as its primary language model and Google "
            "Gemini as a fallback. If both model providers are unavailable, a deterministic "
            "keyword-based local heuristic handles ticket triage. Ticket text is normalized "
            "and SHA-256 hashed for in-memory result caching."
        ),
    },
    {
        "id": "tone-rewriting",
        "title": "Response tone rewriting",
        "source": "README.md#live-features",
        "text": (
            "SupportIQ can rewrite a drafted customer response in empathetic, concise, or "
            "technical tones. The tone adjuster preserves the intended response while "
            "changing its style."
        ),
    },
    {
        "id": "technology",
        "title": "Technology stack",
        "source": "README.md#tech-stack",
        "text": (
            "The frontend uses React, Vite, JavaScript, and Tailwind CSS. The backend uses "
            "Python, FastAPI, and Pydantic. AI integrations use Groq-hosted Qwen and Google "
            "Gemini. The application exposes REST API endpoints."
        ),
    },
    {
        "id": "local-development",
        "title": "Local development",
        "source": "README.md#quick-start-local-run-instructions",
        "text": (
            "For local development, start the FastAPI backend from the backend directory "
            "with Uvicorn on port 8000, then start the React frontend from the frontend "
            "directory with Vite on port 5173. The frontend Vite development server proxies "
            "API requests to the backend."
        ),
    },
    {
        "id": "architecture",
        "title": "Application architecture",
        "source": "JUDGES_EVALUATION_GUIDE.md#system-architecture-data-cascade",
        "text": (
            "The application architecture has a React and Vite frontend calling a FastAPI "
            "backend. The ticket triage pipeline checks an in-memory cache, tries Groq, "
            "falls back to Google Gemini, then uses a local heuristic if model providers "
            "fail. The backend also supports risk detection, response rewriting, and "
            "latency telemetry."
        ),
    },
]

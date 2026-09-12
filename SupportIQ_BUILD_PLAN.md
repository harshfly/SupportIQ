# 🎫 SupportIQ — AI Customer Support Ticket Assistant

**Hackathon Build Spec — Full Stack + Free AI Integration**
Target: 1.5–2 hours | Apple-inspired modern UI | Web + Mobile Responsive

---

## 1. Concept & Winning Angle

**One-liner:** SupportIQ instantly classifies incoming support tickets, assigns priority, and drafts a ready-to-send reply — turning a 10-minute triage task into a 3-second one.

**Why this wins on judging criteria:**
| Criteria | How SupportIQ delivers |
|---|---|
| Understanding business requirements | Mirrors real support workflows: intake → classify → prioritize → respond |
| Fast problem-solving | Single AI call returns structured JSON — no over-engineering |
| Effective use of AI tools | Clean prompt design, structured output, graceful fallback handling |
| Explain technical decisions | Groq for near-instant inference, FastAPI for clean typed API, React for polish |

**Demo narrative (30 sec pitch):**
"Support teams drown in unsorted tickets. SupportIQ reads a ticket, tells you what it's about, how urgent it is, and drafts a reply — instantly, for free, using open-source LLMs."

---

## 2. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend | **React (Vite) + TailwindCSS** | Fast build, easy Apple-style theming |
| Backend | **FastAPI (Python)** | Async, typed, fast to write, great with LLM SDKs |
| AI | **Groq API** (`llama-3.3-70b-versatile`) | Free tier, no credit card, extremely fast inference (demo-friendly) |
| Styling | Tailwind + custom CSS variables (Apple HIG-inspired) | Modern, minimal, glassmorphism |
| State | React `useState`/`useEffect` only | No need for Redux at this scale |
| Deployment (optional) | Vercel (frontend) + Render/Railway (backend) | Fast free deploys if time allows |

**Free AI setup:** Go to [console.groq.com](https://console.groq.com) → sign up free → generate API key. No billing required.

---

## 3. Folder Structure

```
supportiq/
├── backend/
│   ├── main.py                # FastAPI app entrypoint
│   ├── ai_service.py          # Groq API call + prompt logic
│   ├── models.py              # Pydantic request/response schemas
│   ├── requirements.txt
│   └── .env                   # GROQ_API_KEY=xxxx
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── index.css           # Apple-theme design tokens
│   │   ├── components/
│   │   │   ├── TicketForm.jsx
│   │   │   ├── ResultCard.jsx
│   │   │   ├── PriorityBadge.jsx
│   │   │   ├── SamplePresets.jsx
│   │   │   └── LoadingState.jsx
│   │   └── api/
│   │       └── client.js       # fetch wrapper to backend
│   └── public/
│       └── favicon.svg
│
└── README.md                   # Submission write-up (AI tools + prompts used)
```

---

## 4. Backend — FastAPI

### `requirements.txt`
```
fastapi
uvicorn[standard]
groq
python-dotenv
pydantic
```

### `models.py`
```python
from pydantic import BaseModel

class TicketRequest(BaseModel):
    ticket_text: str

class TicketResponse(BaseModel):
    category: str
    priority: str
    confidence: str
    suggested_response: str
    reasoning: str
```

### `ai_service.py`
```python
import os, json, re
from groq import Groq
from dotenv import load_dotenv

load_dotenv()
client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are an expert customer support triage assistant.
Given a customer ticket, analyze it and return ONLY valid JSON (no markdown, no extra text) with this exact shape:
{
  "category": "Billing" | "Technical" | "Account" | "General" | "Feature Request",
  "priority": "Low" | "Medium" | "High" | "Urgent",
  "confidence": "High" | "Medium" | "Low",
  "suggested_response": "a short, empathetic, professional draft reply (3-4 sentences)",
  "reasoning": "one sentence explaining the priority level"
}
Classify priority as Urgent if there is anger, data loss, security, or payment failure language.
"""

def analyze_ticket(ticket_text: str) -> dict:
    completion = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": ticket_text}
        ],
        temperature=0.3,
        max_tokens=500,
    )
    raw = completion.choices[0].message.content.strip()
    # Strip accidental markdown fences
    raw = re.sub(r"^```json|```$", "", raw, flags=re.MULTILINE).strip()
    return json.loads(raw)
```

### `main.py`
```python
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import TicketRequest, TicketResponse
from ai_service import analyze_ticket

app = FastAPI(title="SupportIQ API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten for production
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health():
    return {"status": "ok", "service": "SupportIQ"}

@app.post("/api/analyze-ticket", response_model=TicketResponse)
def analyze(req: TicketRequest):
    if not req.ticket_text.strip():
        raise HTTPException(status_code=400, detail="Ticket text cannot be empty")
    try:
        result = analyze_ticket(req.ticket_text)
        return TicketResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")
```

Run locally:
```bash
cd backend
pip install -r requirements.txt
echo "GROQ_API_KEY=your_key_here" > .env
uvicorn main:app --reload --port 8000
```

---

## 5. Frontend — React + Apple-Style UI

### Design tokens (`index.css`)
Apple-inspired: soft neutral backgrounds, SF-Pro-like system font stack, subtle shadows, rounded-2xl cards, glass blur on the result panel, restrained accent color (Apple blue).

```css
:root {
  --bg: #f5f5f7;
  --surface: rgba(255, 255, 255, 0.72);
  --surface-solid: #ffffff;
  --text-primary: #1d1d1f;
  --text-secondary: #6e6e73;
  --accent: #0071e3;
  --accent-hover: #0077ed;
  --border: rgba(0,0,0,0.08);
  --radius: 20px;
  --shadow: 0 8px 30px rgba(0,0,0,0.06);

  --urgent: #ff3b30;
  --high: #ff9500;
  --medium: #ffcc00;
  --low: #34c759;
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--bg);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Roboto, sans-serif;
  color: var(--text-primary);
}

.glass-card {
  background: var(--surface);
  backdrop-filter: blur(20px) saturate(180%);
  -webkit-backdrop-filter: blur(20px) saturate(180%);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.btn-primary {
  background: var(--accent);
  color: white;
  border: none;
  border-radius: 980px;
  padding: 12px 28px;
  font-weight: 600;
  font-size: 15px;
  transition: background 0.2s ease, transform 0.1s ease;
}
.btn-primary:hover { background: var(--accent-hover); }
.btn-primary:active { transform: scale(0.97); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
```

### `App.jsx` (core structure)
```jsx
import { useState } from "react";
import TicketForm from "./components/TicketForm";
import ResultCard from "./components/ResultCard";
import LoadingState from "./components/LoadingState";
import { analyzeTicket } from "./api/client";

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async (text) => {
    setLoading(true); setError(null); setResult(null);
    try {
      const data = await analyzeTicket(text);
      setResult(data);
    } catch (err) {
      setError("Couldn't analyze the ticket. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", padding: "24px" }}>
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <header style={{ textAlign: "center", marginBottom: 32, marginTop: 24 }}>
          <h1 style={{ fontSize: "clamp(28px, 5vw, 40px)", fontWeight: 700, letterSpacing: "-0.02em" }}>
            SupportIQ
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 17 }}>
            AI-powered ticket triage — instant classification & response drafts
          </p>
        </header>

        <TicketForm onSubmit={handleAnalyze} loading={loading} />

        {loading && <LoadingState />}
        {error && <p style={{ color: "var(--urgent)", textAlign: "center" }}>{error}</p>}
        {result && <ResultCard result={result} />}
      </div>
    </div>
  );
}
```

### `api/client.js`
```js
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function analyzeTicket(ticketText) {
  const res = await fetch(`${API_URL}/api/analyze-ticket`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ticket_text: ticketText }),
  });
  if (!res.ok) throw new Error("API error");
  return res.json();
}
```

### `PriorityBadge.jsx`
```jsx
const COLORS = {
  Urgent: "var(--urgent)",
  High: "var(--high)",
  Medium: "var(--medium)",
  Low: "var(--low)",
};

export default function PriorityBadge({ priority }) {
  return (
    <span style={{
      background: COLORS[priority] || "#999",
      color: "#fff",
      padding: "4px 14px",
      borderRadius: 980,
      fontSize: 13,
      fontWeight: 600,
    }}>
      {priority}
    </span>
  );
}
```

*(TicketForm, ResultCard, SamplePresets, LoadingState follow the same pattern — clean glass-card containers, generous spacing, rounded corners, system font. Ask me to generate any of these in full if you want them written out too.)*

**Mobile responsiveness:** use `clamp()` for font sizes, `max-width: 720px; margin: 0 auto; padding: 16px` on containers, and flex-wrap on any side-by-side elements (badges + text) so they stack on narrow screens. Test at 375px width.

---

## 6. Build Order (fits the 1.5–2 hr window)

1. **Backend first** (30 min) — get `/api/analyze-ticket` returning correct JSON via curl/Postman before touching UI.
2. **Frontend skeleton** (20 min) — form + fetch wired up, plain styling.
3. **Apple theme pass** (20 min) — apply CSS tokens, glass cards, spacing, priority colors.
4. **Sample preset tickets** (10 min) — 3 one-click examples (angry billing complaint, simple how-to question, urgent security issue) so the demo never depends on live typing.
5. **Error/loading states** (10 min) — skeleton loader, friendly error message.
6. **Mobile check + polish** (10 min) — resize browser to phone width, fix any overflow.
7. **README + pitch prep** (10 min) — see below.

---

## 7. Sample Preset Tickets (for demo reliability)

```js
export const SAMPLE_TICKETS = [
  "I was charged twice for my subscription this month and no one has responded to my last 3 emails. This is unacceptable, I want a refund NOW.",
  "Hi, how do I change my account email address? Couldn't find the setting.",
  "URGENT: I think my account was hacked, there are login attempts from a country I've never visited and my payment method was changed without my permission.",
];
```

---

## 8. README.md Template (Submission Write-up)

```markdown
# SupportIQ — AI Customer Support Ticket Assistant

## What it does
Classifies incoming support tickets by category and priority, and drafts a
ready-to-send reply — using a single structured LLM call.

## Tech Stack
- Frontend: React (Vite) + Tailwind, Apple HIG-inspired design
- Backend: FastAPI (Python)
- AI: Groq API, llama-3.3-70b-versatile (free tier)

## AI Tools Used
- Groq API for ticket classification + response generation
- [Your coding assistant, e.g. Claude/Cursor/Copilot] for scaffolding and UI polish

## Key Prompt
See `backend/ai_service.py` — a single system prompt enforcing strict JSON
output (category, priority, confidence, suggested_response, reasoning),
with explicit urgency-detection rules (anger, security, payment failure language).

## Key Technical Decisions
- Groq chosen over other free APIs for inference speed (demo needs to feel instant)
- Structured JSON output (not freeform text) for reliable, parseable UI rendering
- Sample preset tickets included so the demo doesn't depend on live typing

## Running locally
See backend/ and frontend/ setup instructions in BUILD_PLAN.md
```

---

## 9. Judging Day Checklist

- [ ] Backend running, `.env` has valid `GROQ_API_KEY`
- [ ] Frontend `VITE_API_URL` points to correct backend port
- [ ] All 3 sample tickets tested and returning clean JSON
- [ ] Mobile width tested (resize browser or open on phone)
- [ ] README filled in with prompts + tool explanation
- [ ] 30-second pitch memorized (see Section 1)
- [ ] Have a fallback screen-recording in case live demo/wifi fails

---

## 10. Stretch Goals (only if time remains)

- Ticket history list (in-memory array, no DB needed)
- Dark mode toggle (Apple-style, respects `prefers-color-scheme`)
- Copy-to-clipboard button on the suggested response
- Animated priority badge pulse for "Urgent" tickets

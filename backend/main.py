import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import (
    TicketRequest,
    TicketResponse,
    HealthResponse,
    RewriteRequest,
    RewriteResponse,
    KnowledgeQuestionRequest,
    KnowledgeAnswerResponse,
)
from ai_service import analyze_ticket, rewrite_tone, get_groq_client, MODEL_NAME
from rag_service import (
    RagGenerationError,
    RagProviderUnavailable,
    answer_document_question,
)

app = FastAPI(
    title="SupportIQ API",
    description="AI-powered customer support ticket classification, prioritization, and response generation",
    version="1.0.0"
)

# Enable CORS for local Vite dev server and production frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SAMPLE_TICKETS = [
    {
        "id": "sample-1",
        "title": "Double Charge on Subscription",
        "category": "Billing",
        "priority": "Urgent",
        "text": "I was charged twice for my subscription this month and no one has responded to my last 3 emails. This is unacceptable, I want a refund NOW."
    },
    {
        "id": "sample-2",
        "title": "Change Account Email",
        "category": "Account",
        "priority": "Low",
        "text": "Hi, how do I change my account email address? Couldn't find the setting in my user preferences."
    },
    {
        "id": "sample-3",
        "title": "Potential Security Compromise",
        "category": "Security",
        "priority": "Urgent",
        "text": "URGENT: I think my account was hacked, there are login attempts from a country I've never visited and my payment method was changed without my permission."
    },
    {
        "id": "sample-4",
        "title": "Database Connection Timeout",
        "category": "Technical",
        "priority": "High",
        "text": "Our team is getting HTTP 504 Gateway Timeout whenever we query the reporting dashboard since this morning's update. Our entire operations team is blocked."
    },
    {
        "id": "sample-5",
        "title": "SAML SSO Certificate Mismatch",
        "category": "Security",
        "priority": "Urgent",
        "text": "Our enterprise single sign-on (SSO) integration has broken after updating our Okta signing certificate this morning. All 350 staff members cannot access workflows."
    },
    {
        "id": "sample-6",
        "title": "Shopify Webhook Delivery Failures",
        "category": "Technical",
        "priority": "High",
        "text": "Roughly 25% of order.created webhooks from Shopify are returning 500 errors or timing out silently during peak flash sales. Customers are being charged without fulfillment."
    },
    {
        "id": "sample-7",
        "title": "GDPR Deletion Request",
        "category": "Account",
        "priority": "Medium",
        "text": "Pursuant to Article 17 of GDPR, I am formally requesting complete permanent erasure of all personal data, telemetry, and payment records within 30 days."
    },
    {
        "id": "sample-8",
        "title": "iOS Dark Mode Feature Request",
        "category": "Feature Request",
        "priority": "Low",
        "text": "I would really love to see a dark mode option in the iOS app. The bright white screens are hard on my eyes when using the app at night."
    }
]

@app.get("/", response_model=HealthResponse)
@app.get("/api/health", response_model=HealthResponse)
def health_check():
    client = get_groq_client()
    return HealthResponse(
        status="ok",
        service="SupportIQ Backend",
        groq_configured=bool(client is not None),
        model=MODEL_NAME
    )

@app.get("/api/sample-tickets")
def get_sample_tickets():
    return {"samples": SAMPLE_TICKETS}

@app.post("/api/analyze-ticket", response_model=TicketResponse)
def analyze(req: TicketRequest):
    if not req.ticket_text or not req.ticket_text.strip():
        raise HTTPException(status_code=400, detail="Ticket text cannot be empty.")
    
    if len(req.ticket_text.strip()) < 5:
        raise HTTPException(status_code=400, detail="Ticket text is too short to analyze.")

    try:
        result = analyze_ticket(req.ticket_text)
        return TicketResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ticket analysis encountered an error: {str(e)}")

@app.post("/api/rewrite-tone", response_model=RewriteResponse)
def rewrite(req: RewriteRequest):
    if not req.response_text or not req.response_text.strip():
        raise HTTPException(status_code=400, detail="Response text cannot be empty.")
    
    try:
        result = rewrite_tone(req.response_text, req.tone, req.category)
        return RewriteResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Tone rewrite failed: {str(e)}")

@app.post("/api/knowledge/answer", response_model=KnowledgeAnswerResponse)
def answer_knowledge_question(req: KnowledgeQuestionRequest):
    try:
        return answer_document_question(req.question)
    except RagProviderUnavailable as e:
        raise HTTPException(status_code=503, detail=str(e)) from e
    except RagGenerationError as e:
        raise HTTPException(status_code=502, detail=str(e)) from e

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

from pydantic import BaseModel, Field
from typing import Optional, List

class TicketRequest(BaseModel):
    ticket_text: str = Field(..., description="The content of the incoming customer support ticket")

class TicketResponse(BaseModel):
    category: str = Field(..., description="Classification category: Billing, Technical, Account, Security, General, or Feature Request")
    priority: str = Field(..., description="Priority level: Low, Medium, High, or Urgent")
    confidence: str = Field(..., description="Confidence rating: High, Medium, or Low")
    suggested_response: str = Field(..., description="Empathetic, professional 3-4 sentence drafted response")
    reasoning: str = Field(..., description="Short explanation of why this priority was assigned")
    sentiment: Optional[str] = Field("Neutral", description="Detected customer sentiment (e.g. Frustrated, Concerned, Neutral, Inquisitive)")
    estimated_resolution_time: Optional[str] = Field("Under 4 hours", description="Expected turnaround time based on priority")
    tags: Optional[List[str]] = Field(default_factory=list, description="Extracted keywords or topics")
    source: Optional[str] = Field("groq", description="AI provider: groq, gemini, or fallback")
    cached: Optional[bool] = Field(False, description="True if result served from in-memory cache")
    risk_warning: Optional[str] = Field(None, description="Proactive risk alert (e.g. Chargeback threat, security breach, outage)")
    recommended_routing: Optional[str] = Field(None, description="Recommended escalation tier or department")
    latency_ms: Optional[int] = Field(None, description="End-to-end AI inference latency in milliseconds")

class RewriteRequest(BaseModel):
    response_text: str = Field(..., description="The drafted response to be rewritten")
    tone: str = Field(..., description="Target tone: empathetic, concise, or technical")
    category: Optional[str] = Field(None, description="Optional ticket category context")

class RewriteResponse(BaseModel):
    rewritten_response: str
    tone: str
    source: Optional[str] = "groq"

class HealthResponse(BaseModel):
    status: str
    service: str
    groq_configured: bool
    model: str

class KnowledgeQuestionRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=1000)

class KnowledgeSource(BaseModel):
    id: str
    title: str
    source: str
    score: float

class KnowledgeAnswerResponse(BaseModel):
    answer: str
    sources: List[KnowledgeSource]
    provider: str
    model: Optional[str] = None


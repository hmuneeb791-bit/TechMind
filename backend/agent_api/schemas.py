from pydantic import BaseModel
from typing import Optional, Dict, Any


class AgentQuery(BaseModel):
    """Schema for agent query."""
    query: str
    context: Optional[Dict[str, Any]] = None
    force_agent: Optional[str] = None  # 'rag', 'learning', etc.


class AgentResponse(BaseModel):
    """Schema for agent response."""
    success: bool
    response: str
    agent_used: str
    confidence: float
    metadata: Dict[str, Any]
    error: Optional[str] = None


class DocumentIngestRequest(BaseModel):
    """Schema for document ingestion request."""
    content_id: int


class DocumentIngestResponse(BaseModel):
    """Schema for document ingestion response."""
    success: bool
    chunks_created: int
    message: str
    error: Optional[str] = None

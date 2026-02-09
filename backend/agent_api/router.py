from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from config.database import get_db
from auth.dependencies import get_current_user
from db.models import User
from agents.orchestrator import orchestrator
from agents.a2a_protocol import AgentType
from rag.ingestion import process_and_store_content
from rag.retrieval import search_documents
from .schemas import (
    AgentQuery,
    AgentResponse,
    DocumentIngestRequest,
    DocumentIngestResponse
)

router = APIRouter(prefix="/agent", tags=["AI Agents"])


@router.post("/query", response_model=AgentResponse)
async def query_agent(
    query_data: AgentQuery,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Query the AI agent system.
    
    - Automatically routes to appropriate agent
    - Supports RAG and learning agents
    - Personalized responses based on user profile
    """
    # Map string agent type to enum
    force_agent = None
    if query_data.force_agent:
        try:
            force_agent = AgentType(query_data.force_agent)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid agent type: {query_data.force_agent}"
            )
    
    # Process through orchestrator
    result = await orchestrator.process(
        query=query_data.query,
        user=current_user,
        db=db,
        context=query_data.context,
        force_agent=force_agent
    )
    
    return AgentResponse(**result)


@router.post("/ingest", response_model=DocumentIngestResponse)
async def ingest_document(
    request: DocumentIngestRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Ingest a document into the RAG system.
    
    - Processes uploaded content
    - Generates embeddings
    - Stores in vector database
    """
    result = process_and_store_content(db, request.content_id)
    
    if result["success"]:
        return DocumentIngestResponse(
            success=True,
            chunks_created=result.get("chunks_created", 0),
            message=f"Document ingested successfully with {result.get('chunks_created', 0)} chunks"
        )
    else:
        return DocumentIngestResponse(
            success=False,
            chunks_created=0,
            message="Document ingestion failed",
            error=result.get("error")
        )


@router.get("/search")
async def search_knowledge_base(
    q: str,
    top_k: int = 5,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Search the knowledge base directly.
    
    - Semantic search across all ingested documents
    - Returns relevant chunks with similarity scores
    """
    results = search_documents(db, q, top_k)
    
    return {
        "query": q,
        "results_found": len(results),
        "documents": results
    }


@router.post("/context")
async def context_aware_query(
    query_data: AgentQuery,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Context-aware sidebar AI assistant.
    
    - Accepts page context
    - Provides contextual help
    - Supports text selection queries
    """
    # Add user context
    if not query_data.context:
        query_data.context = {}
    
    query_data.context["user_role"] = current_user.role.value
    query_data.context["sidebar_query"] = True
    
    # Process through orchestrator
    result = await orchestrator.process(
        query=query_data.query,
        user=current_user,
        db=db,
        context=query_data.context
    )
    
    return result

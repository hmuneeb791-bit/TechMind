"""
RAG Agent - Document-based question answering.
"""
from typing import Dict, Any
from sqlalchemy.orm import Session
from .a2a_protocol import AgentType, AgentResponse
from rag.retrieval import get_relevant_chunks
from utils.ai_engine import ai_engine


class RAGAgent:
    """Agent for RAG-based question answering."""
    
    def __init__(self):
        self.agent_type = AgentType.RAG
    
    async def process_query(
        self,
        query: str,
        db: Session,
        context: Dict[str, Any] = None
    ) -> AgentResponse:
        """
        Process a query using RAG.
        
        Args:
            query: User question
            db: Database session
            context: Additional context
        
        Returns:
            AgentResponse with answer and sources
        """
        try:
            # Retrieve relevant chunks
            relevant_context = get_relevant_chunks(db, query, top_k=3)
            
            if not relevant_context:
                return AgentResponse(
                    agent_type=self.agent_type,
                    success=True,
                    response="I don't have enough information in my knowledge base to answer that question.",
                    confidence=0.3,
                    metadata={"sources_found": 0}
                )
            
            # Create prompt with context
            system_prompt = """You are an educational AI assistant. Answer the question based strictly on the provided context. 
If the context doesn't contain enough information, say so. Always cite your sources."""
            
            user_prompt = f"""Context from knowledge base:
{relevant_context}

Question: {query}

Please provide a comprehensive answer based on the context above."""
            
            # Generate response using hybrid AI
            ai_response = await ai_engine.generate(
                prompt=user_prompt,
                system_prompt=system_prompt,
                temperature=0.3  # Lower temperature for factual answers
            )
            
            if not ai_response["success"]:
                return AgentResponse(
                    agent_type=self.agent_type,
                    success=False,
                    response="",
                    error=ai_response.get("error")
                )
            
            return AgentResponse(
                agent_type=self.agent_type,
                success=True,
                response=ai_response["response"],
                confidence=ai_response.get("confidence", 0.7),
                metadata={
                    "provider": ai_response.get("provider"),
                    "model": ai_response.get("model"),
                    "has_context": True
                }
            )
        
        except Exception as e:
            return AgentResponse(
                agent_type=self.agent_type,
                success=False,
                response="",
                error=f"RAG processing failed: {str(e)}"
            )

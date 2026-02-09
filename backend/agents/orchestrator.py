"""
Orchestrator Agent - Routes queries to appropriate specialized agents.
"""
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from .a2a_protocol import AgentType, AgentResponse, A2AMessage, MessageType
from .rag_agent import RAGAgent
from .learning_agent import LearningAgent
from utils.ai_engine import ai_engine
from db.models import User


class OrchestratorAgent:
    """Main orchestrator that routes queries to specialized agents."""
    
    def __init__(self):
        self.agent_type = AgentType.ORCHESTRATOR
        
        # Initialize specialized agents
        self.rag_agent = RAGAgent()
        self.learning_agent = LearningAgent()
    
    async def classify_intent(self, query: str) -> AgentType:
        """
        Classify user intent to route to appropriate agent.
        
        Args:
            query: User query
        
        Returns:
            AgentType to handle the query
        """
        # Keywords for agent classification
        rag_keywords = ["document", "pdf", "content", "what does", "explain from", "according to"]
        learning_keywords = ["learn", "understand", "teach", "explain", "how to", "help me"]
        
        query_lower = query.lower()
        
        # Check for RAG keywords
        if any(keyword in query_lower for keyword in rag_keywords):
            return AgentType.RAG
        
        # Default to learning agent for educational queries
        return AgentType.LEARNING
    
    async def process(
        self,
        query: str,
        user: User,
        db: Session,
        context: Optional[Dict[str, Any]] = None,
        force_agent: Optional[AgentType] = None
    ) -> Dict[str, Any]:
        """
        Process user query through orchestration.
        
        Args:
            query: User question
            user: Current user
            db: Database session
            context: Additional context
            force_agent: Force specific agent (for testing)
        
        Returns:
            Combined response from agent(s)
        """
        try:
            # Classify intent (or use forced agent)
            if force_agent:
                target_agent = force_agent
            else:
                target_agent = await self.classify_intent(query)
            
            # Route to appropriate agent
            if target_agent == AgentType.RAG:
                response = await self.rag_agent.process_query(query, db, context)
            elif target_agent == AgentType.LEARNING:
                response = await self.learning_agent.process_query(query, user, db, context)
            else:
                # Fallback to direct AI
                response = await self._direct_response(query)
            
            # Format final response
            return {
                "success": response.success,
                "response": response.response,
                "agent_used": response.agent_type.value,
                "confidence": response.confidence,
                "metadata": response.metadata,
                "error": response.error
            }
        
        except Exception as e:
            return {
                "success": False,
                "response": "",
                "agent_used": "orchestrator",
                "confidence": 0.0,
                "metadata": {},
                "error": f"Orchestration failed: {str(e)}"
            }
    
    async def _direct_response(self, query: str) -> AgentResponse:
        """Generate direct response without specialized agent."""
        ai_response = await ai_engine.generate(
            prompt=query,
            system_prompt="You are TeachMind, an educational AI assistant. Provide helpful, accurate answers."
        )
        
        if ai_response["success"]:
            return AgentResponse(
                agent_type=self.agent_type,
                success=True,
                response=ai_response["response"],
                confidence=ai_response.get("confidence", 0.6)
            )
        else:
            return AgentResponse(
                agent_type=self.agent_type,
                success=False,
                response="",
                error=ai_response.get("error")
            )


# Global orchestrator instance
orchestrator = OrchestratorAgent()

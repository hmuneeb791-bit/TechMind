"""
Learning Agent - Personalized learning assistance.
"""
from typing import Dict, Any
from sqlalchemy.orm import Session
from .a2a_protocol import AgentType, AgentResponse
from utils.ai_engine import ai_engine
from db.models import User


class LearningAgent:
    """Agent for personalized learning assistance."""
    
    def __init__(self):
        self.agent_type = AgentType.LEARNING
    
    async def process_query(
        self,
        query: str,
        user: User,
        db: Session,
        context: Dict[str, Any] = None
    ) -> AgentResponse:
        """
        Process a learning-related query.
        
        Args:
            query: User question
            user: Current user
            db: Database session
            context: Additional context
        
        Returns:
            AgentResponse with personalized guidance
        """
        try:
            # Build personalized system prompt
            system_prompt = f"""You are a personalized learning assistant for {user.username}.
Your role is to:
1. Provide clear, educational explanations
2. Adapt to the student's level
3. Encourage learning and curiosity
4. Break down complex topics
5. Suggest practice exercises when appropriate

Be supportive, patient, and encouraging."""
            
            # Add student profile context if available
            if hasattr(user, 'student_profile') and user.student_profile:
                profile = user.student_profile
                if profile.learning_style:
                    system_prompt += f"\n\nLearning style: {profile.learning_style}"
                if profile.weak_areas:
                    system_prompt += f"\nAreas to focus on: {profile.weak_areas}"
            
            # Generate response
            ai_response = await ai_engine.generate(
                prompt=query,
                system_prompt=system_prompt,
                temperature=0.7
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
                    "personalized": True
                }
            )
        
        except Exception as e:
            return AgentResponse(
                agent_type=self.agent_type,
                success=False,
                response="",
                error=f"Learning agent failed: {str(e)}"
            )

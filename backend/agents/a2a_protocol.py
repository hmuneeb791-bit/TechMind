"""
A2A (Agent-to-Agent) Communication Protocol.
"""
from typing import Dict, Any, Optional
from enum import Enum
from datetime import datetime


class AgentType(str, Enum):
    """Agent types in the system."""
    ORCHESTRATOR = "orchestrator"
    RAG = "rag"
    LEARNING = "learning"
    TRANSLATION = "translation"
    ANALYTICS = "analytics"
    ASSESSMENT = "assessment"
    SAFETY = "safety"
    RECOMMENDATION = "recommendation"


class MessageType(str, Enum):
    """Message types for agent communication."""
    QUERY = "query"
    RESPONSE = "response"
    TASK = "task"
    RESULT = "result"
    ERROR = "error"


class A2AMessage:
    """Standard message format for agent-to-agent communication."""
    
    def __init__(
        self,
        from_agent: AgentType,
        to_agent: AgentType,
        message_type: MessageType,
        content: str,
        context: Optional[Dict[str, Any]] = None,
        priority: str = "normal",
        task_id: Optional[str] = None
    ):
        self.from_agent = from_agent
        self.to_agent = to_agent
        self.message_type = message_type
        self.content = content
        self.context = context or {}
        self.priority = priority
        self.task_id = task_id
        self.timestamp = datetime.utcnow()
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert message to dictionary."""
        return {
            "from_agent": self.from_agent.value,
            "to_agent": self.to_agent.value,
            "message_type": self.message_type.value,
            "content": self.content,
            "context": self.context,
            "priority": self.priority,
            "task_id": self.task_id,
            "timestamp": self.timestamp.isoformat()
        }
    
    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> 'A2AMessage':
        """Create message from dictionary."""
        return cls(
            from_agent=AgentType(data["from_agent"]),
            to_agent=AgentType(data["to_agent"]),
            message_type=MessageType(data["message_type"]),
            content=data["content"],
            context=data.get("context"),
            priority=data.get("priority", "normal"),
            task_id=data.get("task_id")
        )


class AgentResponse:
    """Standard response format from agents."""
    
    def __init__(
        self,
        agent_type: AgentType,
        success: bool,
        response: str,
        confidence: float = 0.5,
        metadata: Optional[Dict[str, Any]] = None,
        error: Optional[str] = None
    ):
        self.agent_type = agent_type
        self.success = success
        self.response = response
        self.confidence = confidence
        self.metadata = metadata or {}
        self.error = error
        self.timestamp = datetime.utcnow()
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert response to dictionary."""
        return {
            "agent_type": self.agent_type.value,
            "success": self.success,
            "response": self.response,
            "confidence": self.confidence,
            "metadata": self.metadata,
            "error": self.error,
            "timestamp": self.timestamp.isoformat()
        }

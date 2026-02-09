from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class MessageCreate(BaseModel):
    """Schema for creating a message."""
    room_id: str
    recipient_id: Optional[int] = None
    content: str
    is_group: bool = False


class MessageResponse(BaseModel):
    """Schema for message response."""
    id: int
    room_id: str
    sender_id: int
    recipient_id: Optional[int]
    content: str
    is_encrypted: bool
    is_group: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

from typing import List, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from db.models import Message, User


def create_message(
    db: Session,
    room_id: str,
    sender_id: int,
    content: str,
    recipient_id: Optional[int] = None,
    is_group: bool = False
) -> Message:
    """Create a new message."""
    message = Message(
        room_id=room_id,
        sender_id=sender_id,
        recipient_id=recipient_id,
        content=content,
        is_group=is_group,
        is_encrypted=False  # TODO: Implement encryption
    )
    
    db.add(message)
    db.commit()
    db.refresh(message)
    
    return message


def get_room_messages(
    db: Session,
    room_id: str,
    skip: int = 0,
    limit: int = 50
) -> List[Message]:
    """Get messages for a specific room."""
    return db.query(Message).filter(
        Message.room_id == room_id
    ).order_by(Message.created_at.desc()).offset(skip).limit(limit).all()


def search_messages(
    db: Session,
    room_id: str,
    search_query: str,
    skip: int = 0,
    limit: int = 50
) -> List[Message]:
    """Search messages in a room."""
    return db.query(Message).filter(
        Message.room_id == room_id,
        Message.content.contains(search_query)
    ).order_by(Message.created_at.desc()).offset(skip).limit(limit).all()


def get_user_conversations(db: Session, user_id: int) -> List[str]:
    """Get list of room IDs where user has participated."""
    messages = db.query(Message.room_id).filter(
        (Message.sender_id == user_id) | (Message.recipient_id == user_id)
    ).distinct().all()
    
    return [msg.room_id for msg in messages]


def get_unread_count(db: Session, room_id: str, user_id: int, last_read: datetime) -> int:
    """Get count of unread messages in a room."""
    return db.query(Message).filter(
        Message.room_id == room_id,
        Message.sender_id != user_id,
        Message.created_at > last_read
    ).count()

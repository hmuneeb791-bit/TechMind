import json
from typing import List
from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect, HTTPException, status, Query
from sqlalchemy.orm import Session
from config.database import get_db
from auth.dependencies import get_current_user
from db.models import User
from .schemas import MessageResponse
from .websocket import manager
from .service import create_message, get_room_messages, search_messages, get_user_conversations

router = APIRouter(prefix="/chat", tags=["Chat & Messaging"])


@router.websocket("/ws/{room_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    room_id: str,
    token: str,
    db: Session = Depends(get_db)
):
    """
    WebSocket endpoint for real-time chat.
    
    - Connect to a chat room
    - Send and receive messages in real-time
    - Automatic persistence to database
    
    Usage:
    ws://localhost:8000/chat/ws/{room_id}?token={jwt_token}
    """
    # Authenticate user from token
    # Note: In production, implement proper JWT validation for WebSocket
    # For now, we'll accept the connection and validate later
    
    # TODO: Implement JWT validation for WebSocket
    # For now, using a placeholder user_id (should extract from token)
    user_id = 1  # Placeholder - extract from JWT token
    
    await manager.connect(websocket, room_id, user_id)
    
    try:
        # Send connection confirmation
        await manager.send_personal_message(
            json.dumps({
                "type": "connection",
                "message": f"Connected to room {room_id}",
                "users_online": manager.get_room_users(room_id)
            }),
            websocket
        )
        
        # Notify room about new user
        await manager.broadcast_to_room(
            room_id,
            json.dumps({
                "type": "user_joined",
                "user_id": user_id,
                "room_id": room_id
            }),
            exclude_user=user_id
        )
        
        while True:
            # Receive message from WebSocket
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Save message to database
            message = create_message(
                db=db,
                room_id=room_id,
                sender_id=user_id,
                content=message_data.get("content"),
                recipient_id=message_data.get("recipient_id"),
                is_group=message_data.get("is_group", False)
            )
            
            # Broadcast message to room
            await manager.broadcast_to_room(
                room_id,
                json.dumps({
                    "type": "message",
                    "id": message.id,
                    "sender_id": message.sender_id,
                    "content": message.content,
                    "created_at": message.created_at.isoformat()
                })
            )
    
    except WebSocketDisconnect:
        manager.disconnect(room_id, user_id)
        
        # Notify room about user leaving
        await manager.broadcast_to_room(
            room_id,
            json.dumps({
                "type": "user_left",
                "user_id": user_id,
                "room_id": room_id
            })
        )


@router.get("/rooms/{room_id}/messages", response_model=List[MessageResponse])
async def get_messages(
    room_id: str,
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get chat history for a room.
    
    - Paginated results
    - Returns most recent messages first
    """
    messages = get_room_messages(db, room_id, skip, limit)
    return messages


@router.get("/rooms/{room_id}/search", response_model=List[MessageResponse])
async def search_room_messages(
    room_id: str,
    q: str = Query(..., description="Search query"),
    skip: int = 0,
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Search messages in a room.
    
    - Full-text search on message content
    - Paginated results
    """
    messages = search_messages(db, room_id, q, skip, limit)
    return messages


@router.get("/conversations", response_model=List[str])
async def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get list of room IDs where user has participated.
    
    - Returns all conversation room IDs for current user
    """
    rooms = get_user_conversations(db, current_user.id)
    return rooms


@router.get("/rooms/{room_id}/online")
async def get_online_users(
    room_id: str,
    current_user: User = Depends(get_current_user)
):
    """
    Get list of online users in a room.
    
    - Returns user IDs currently connected via WebSocket
    """
    online_users = manager.get_room_users(room_id)
    return {"room_id": room_id, "online_users": online_users}

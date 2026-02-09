from typing import Dict, List
from fastapi import WebSocket


class ConnectionManager:
    """Manage WebSocket connections."""
    
    def __init__(self):
        # Store active connections: {room_id: {user_id: websocket}}
        self.active_connections: Dict[str, Dict[int, WebSocket]] = {}
    
    async def connect(self, websocket: WebSocket, room_id: str, user_id: int):
        """Accept and store WebSocket connection."""
        await websocket.accept()
        
        if room_id not in self.active_connections:
            self.active_connections[room_id] = {}
        
        self.active_connections[room_id][user_id] = websocket
    
    def disconnect(self, room_id: str, user_id: int):
        """Remove WebSocket connection."""
        if room_id in self.active_connections:
            if user_id in self.active_connections[room_id]:
                del self.active_connections[room_id][user_id]
            
            # Remove room if empty
            if not self.active_connections[room_id]:
                del self.active_connections[room_id]
    
    async def send_personal_message(self, message: str, websocket: WebSocket):
        """Send message to specific WebSocket."""
        await websocket.send_text(message)
    
    async def broadcast_to_room(self, room_id: str, message: str, exclude_user: int = None):
        """Broadcast message to all connections in a room."""
        if room_id in self.active_connections:
            for user_id, connection in self.active_connections[room_id].items():
                if exclude_user is None or user_id != exclude_user:
                    await connection.send_text(message)
    
    def get_room_users(self, room_id: str) -> List[int]:
        """Get list of user IDs in a room."""
        if room_id in self.active_connections:
            return list(self.active_connections[room_id].keys())
        return []
    
    def is_user_online(self, room_id: str, user_id: int) -> bool:
        """Check if user is online in a room."""
        if room_id in self.active_connections:
            return user_id in self.active_connections[room_id]
        return False


# Global connection manager instance
manager = ConnectionManager()

from pydantic import BaseModel, EmailStr
from typing import Optional
from db.models import UserRole


class UserRegister(BaseModel):
    """User registration schema."""
    username: str
    email: EmailStr
    password: str
    role: UserRole


class UserLogin(BaseModel):
    """User login schema."""
    email: str
    password: str


class Token(BaseModel):
    """JWT token response schema."""
    access_token: str
    token_type: str = "bearer"
    user_id: int
    username: str
    role: UserRole


class UserResponse(BaseModel):
    """User response schema."""
    id: int
    username: str
    email: str
    role: UserRole
    is_active: bool
    is_approved: bool
    
    class Config:
        from_attributes = True

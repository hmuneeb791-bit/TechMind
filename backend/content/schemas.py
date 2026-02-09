from pydantic import BaseModel, HttpUrl
from typing import Optional, List
from datetime import datetime


class ContentCreate(BaseModel):
    """Schema for creating content."""
    title: str
    description: Optional[str] = None
    content_type: str  # pdf, video, image, audio, link
    external_url: Optional[HttpUrl] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None


class ContentUpdate(BaseModel):
    """Schema for updating content."""
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None


class ContentResponse(BaseModel):
    """Schema for content response."""
    id: int
    title: str
    description: Optional[str]
    content_type: str
    file_path: Optional[str]
    external_url: Optional[str]
    category: Optional[str]
    tags: Optional[str]
    uploaded_by: Optional[int]
    is_active: bool
    download_count: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

import os
import json
import hashlib
from pathlib import Path
from typing import List, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from fastapi import UploadFile
from config.settings import settings
from db.models import Content, UserRole

# Allowed file extensions
ALLOWED_EXTENSIONS = {
    'pdf': ['.pdf'],
    'video': ['.mp4', '.webm', '.avi', '.mov'],
    'image': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
    'audio': ['.mp3', '.wav', '.m4a', '.ogg']
}


def is_allowed_file(filename: str, content_type: str) -> bool:
    """Check if file extension is allowed for content type."""
    if content_type not in ALLOWED_EXTENSIONS:
        return False
    
    ext = Path(filename).suffix.lower()
    return ext in ALLOWED_EXTENSIONS[content_type]


def generate_file_hash(file_content: bytes) -> str:
    """Generate SHA256 hash for file content."""
    return hashlib.sha256(file_content).hexdigest()


async def save_upload_file(file: UploadFile, content_type: str, user_id: int) -> str:
    """Save uploaded file to disk and return file path."""
    # Create upload directory if it doesn't exist
    upload_dir = Path(settings.UPLOAD_DIR) / content_type
    upload_dir.mkdir(parents=True, exist_ok=True)
    
    # Generate unique filename
    timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
    original_filename = Path(file.filename).stem
    extension = Path(file.filename).suffix
    filename = f"{user_id}_{timestamp}_{original_filename}{extension}"
    
    # Save file
    file_path = upload_dir / filename
    content = await file.read()
    
    with open(file_path, "wb") as f:
        f.write(content)
    
    return str(file_path)


def create_content(
    db: Session,
    title: str,
    content_type: str,
    user_id: int,
    description: Optional[str] = None,
    file_path: Optional[str] = None,
    external_url: Optional[str] = None,
    category: Optional[str] = None,
    tags: Optional[List[str]] = None
) -> Content:
    """Create a new content entry."""
    # Convert tags list to JSON string
    tags_json = json.dumps(tags) if tags else None
    
    content = Content(
        title=title,
        description=description,
        content_type=content_type,
        file_path=file_path,
        external_url=str(external_url) if external_url else None,
        category=category,
        tags=tags_json,
        uploaded_by=user_id,
        access_level=UserRole.STUDENT  # Default access level
    )
    
    db.add(content)
    db.commit()
    db.refresh(content)
    
    return content


def get_content_by_id(db: Session, content_id: int) -> Optional[Content]:
    """Get content by ID."""
    return db.query(Content).filter(Content.id == content_id).first()


def get_all_content(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    content_type: Optional[str] = None
) -> List[Content]:
    """Get all content with optional filtering."""
    query = db.query(Content).filter(Content.is_active == True)
    
    if category:
        query = query.filter(Content.category == category)
    
    if content_type:
        query = query.filter(Content.content_type == content_type)
    
    return query.offset(skip).limit(limit).all()


def update_content(
    db: Session,
    content_id: int,
    title: Optional[str] = None,
    description: Optional[str] = None,
    category: Optional[str] = None,
    tags: Optional[List[str]] = None
) -> Optional[Content]:
    """Update content metadata."""
    content = db.query(Content).filter(Content.id == content_id).first()
    
    if not content:
        return None
    
    if title:
        content.title = title
    if description:
        content.description = description
    if category:
        content.category = category
    if tags:
        content.tags = json.dumps(tags)
    
    content.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(content)
    
    return content


def delete_content(db: Session, content_id: int) -> bool:
    """Soft delete content."""
    content = db.query(Content).filter(Content.id == content_id).first()
    
    if not content:
        return False
    
    content.is_active = False
    content.updated_at = datetime.utcnow()
    db.commit()
    
    return True


def increment_download_count(db: Session, content_id: int) -> bool:
    """Increment download count for content."""
    content = db.query(Content).filter(Content.id == content_id).first()
    
    if not content:
        return False
    
    content.download_count += 1
    db.commit()
    
    return True

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pathlib import Path
from config.database import get_db
from auth.dependencies import get_current_user, require_role
from db.models import User, UserRole
from .schemas import ContentCreate, ContentUpdate, ContentResponse
from .service import (
    is_allowed_file,
    save_upload_file,
    create_content,
    get_content_by_id,
    get_all_content,
    update_content,
    delete_content,
    increment_download_count
)

router = APIRouter(prefix="/content", tags=["Content Management"])


@router.post("/upload", response_model=ContentResponse, status_code=status.HTTP_201_CREATED)
async def upload_content(
    title: str = Form(...),
    content_type: str = Form(...),
    description: Optional[str] = Form(None),
    category: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    external_url: Optional[str] = Form(None),
    current_user: User = Depends(require_role([UserRole.ADMIN, UserRole.TEACHER])),
    db: Session = Depends(get_db)
):
    """
    Upload content (PDF, video, image, audio) or external link.
    
    - Requires teacher or admin role
    - Supports file upload or external URL
    - Validates file types
    """
    # Validate that either file or external_url is provided
    if not file and not external_url:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Either file or external_url must be provided"
        )
    
    file_path = None
    
    # Handle file upload
    if file:
        # Check if file type is allowed
        if not is_allowed_file(file.filename, content_type):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File type not allowed for {content_type}"
            )
        
        # Save file
        try:
            file_path = await save_upload_file(file, content_type, current_user.id)
        except Exception as e:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Error saving file: {str(e)}"
            )
    
    # Create content entry
    content = create_content(
        db=db,
        title=title,
        content_type=content_type,
        user_id=current_user.id,
        description=description,
        file_path=file_path,
        external_url=external_url,
        category=category
    )
    
    return content


@router.get("/", response_model=List[ContentResponse])
async def list_content(
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    content_type: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    List all content with optional filtering.
    
    - Filter by category
    - Filter by content_type
    - Pagination support
    """
    content_list = get_all_content(db, skip, limit, category, content_type)
    return content_list


@router.get("/{content_id}", response_model=ContentResponse)
async def get_content(
    content_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get specific content by ID."""
    content = get_content_by_id(db, content_id)
    
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    return content


@router.put("/{content_id}", response_model=ContentResponse)
async def update_content_metadata(
    content_id: int,
    content_data: ContentUpdate,
    current_user: User = Depends(require_role([UserRole.ADMIN, UserRole.TEACHER])),
    db: Session = Depends(get_db)
):
    """
    Update content metadata.
    
    - Requires teacher or admin role
    - Can update title, description, category, tags
    """
    # Check if content exists and user has permission
    existing_content = get_content_by_id(db, content_id)
    
    if not existing_content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    # Only allow owner or admin to update
    if existing_content.uploaded_by != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this content"
        )
    
    # Update content
    updated_content = update_content(
        db=db,
        content_id=content_id,
        title=content_data.title,
        description=content_data.description,
        category=content_data.category,
        tags=content_data.tags
    )
    
    return updated_content


@router.delete("/{content_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_content_endpoint(
    content_id: int,
    current_user: User = Depends(require_role([UserRole.ADMIN, UserRole.TEACHER])),
    db: Session = Depends(get_db)
):
    """
    Soft delete content.
    
    - Requires teacher or admin role
    - Only owner or admin can delete
    """
    # Check if content exists and user has permission
    existing_content = get_content_by_id(db, content_id)
    
    if not existing_content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    # Only allow owner or admin to delete
    if existing_content.uploaded_by != current_user.id and current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this content"
        )
    
    # Delete content
    success = delete_content(db, content_id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error deleting content"
        )
    
    return None


@router.get("/{content_id}/download")
async def download_content(
    content_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Download content file.
    
    - Increments download count
    - Returns file for download
    """
    content = get_content_by_id(db, content_id)
    
    if not content:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Content not found"
        )
    
    if not content.file_path:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Content has no file (may be external link)"
        )
    
    # Check if file exists
    file_path = Path(content.file_path)
    if not file_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="File not found on server"
        )
    
    # Increment download count
    increment_download_count(db, content_id)
    
    # Return file
    return FileResponse(
        path=str(file_path),
        filename=file_path.name,
        media_type="application/octet-stream"
    )

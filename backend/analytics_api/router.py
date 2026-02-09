from typing import Dict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from config.database import get_db
from auth.dependencies import get_current_user, require_role
from db.models import User, UserRole
from analytics.progress_tracker import (
    track_content_access,
    track_quiz_completion,
    get_student_progress,
    get_completion_stats,
    get_recent_activity
)
from analytics.analytics_engine import AnalyticsEngine
from analytics.dashboard import (
    get_student_dashboard,
    get_teacher_dashboard,
    get_admin_dashboard
)
from .schemas import ProgressTrackRequest, AnalyticsResponse, DashboardResponse

router = APIRouter(prefix="/analytics", tags=["Analytics & Progress"])


@router.post("/track")
async def track_progress(
    request: ProgressTrackRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Track student progress on content.
    
    - Records content access
    - Updates time spent
    - Updates completion percentage
    """
    # Track content access
    progress = track_content_access(
        db=db,
        student_id=current_user.id,
        content_id=request.content_id,
        time_spent=request.time_spent
    )
    
    # Update progress percentage if provided
    if request.progress_percentage is not None:
        track_quiz_completion(
            db=db,
            student_id=current_user.id,
            content_id=request.content_id,
            completion_percentage=request.progress_percentage
        )
    
    return {
        "success": True,
        "message": "Progress tracked successfully",
        "progress_percentage": progress.progress_percentage
    }


@router.get("/progress")
async def get_my_progress(
    content_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get progress for current user.
    
    - Returns all progress if no content_id
    - Returns specific content progress if content_id provided
    """
    progress = get_student_progress(db, current_user.id, content_id)
    
    return {
        "student_id": current_user.id,
        "progress": progress
    }


@router.get("/stats")
async def get_my_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get completion statistics for current user.
    
    - Total content accessed
    - Completion rate
    - Time spent
    - Average progress
    """
    stats = get_completion_stats(db, current_user.id)
    
    return stats


@router.get("/recent")
async def get_my_recent_activity(
    limit: int = 10,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get recent activity for current user.
    
    - Most recently accessed content
    - Progress on each item
    - Time spent
    """
    activity = get_recent_activity(db, current_user.id, limit)
    
    return {"recent_activity": activity}


@router.get("/student/{student_id}", response_model=AnalyticsResponse)
async def get_student_analytics(
    student_id: int,
    current_user: User = Depends(require_role([UserRole.ADMIN, UserRole.TEACHER])),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive analytics for a specific student.
    
    - Requires teacher or admin role
    - Includes completion stats, quiz performance, streaks
    - Weekly activity charts
    """
    analytics = AnalyticsEngine(db)
    data = analytics.get_student_analytics(student_id)
    
    if "error" in data:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=data["error"]
        )
    
    return AnalyticsResponse(student_id=student_id, data=data)


@router.get("/dashboard", response_model=DashboardResponse)
async def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get role-specific dashboard data.
    
    - Student: Personal progress and recommendations
    - Teacher: Class analytics and popular content
    - Admin: System-wide statistics
    """
    if current_user.role == UserRole.STUDENT:
        data = get_student_dashboard(db, current_user.id)
    elif current_user.role == UserRole.TEACHER:
        data = get_teacher_dashboard(db, current_user.id)
    elif current_user.role == UserRole.ADMIN:
        data = get_admin_dashboard(db)
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Visitor role does not have dashboard access"
        )
    
    return DashboardResponse(role=current_user.role.value, data=data)


@router.get("/class", response_model=Dict)
async def get_class_analytics(
    current_user: User = Depends(require_role([UserRole.ADMIN, UserRole.TEACHER])),
    db: Session = Depends(get_db)
):
    """
    Get class-wide analytics.
    
    - Requires teacher or admin role
    - Student engagement metrics
    - Top performing students
    """
    analytics = AnalyticsEngine(db)
    data = analytics.get_class_analytics(current_user.id)
    
    return data

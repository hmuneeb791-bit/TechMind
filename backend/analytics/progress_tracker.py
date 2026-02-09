"""
Progress tracking for student activities.
"""
from typing import List, Dict, Any
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import func
from db.models import Progress, User, Content, QuizResult


def track_content_access(
    db: Session,
    student_id: int,
    content_id: int,
    time_spent: int = 0
) -> Progress:
    """
    Track student access to content.
    
    Args:
        db: Database session
        student_id: Student user ID
        content_id: Content ID
        time_spent: Time spent in seconds
    
    Returns:
        Progress record
    """
    # Check if progress record exists
    progress = db.query(Progress).filter(
        Progress.student_id == student_id,
        Progress.content_id == content_id
    ).first()
    
    if progress:
        # Update existing record
        progress.last_accessed = datetime.utcnow()
        progress.time_spent += time_spent
    else:
        # Create new record
        progress = Progress(
            student_id=student_id,
            content_id=content_id,
            progress_percentage=0,
            time_spent=time_spent,
            last_accessed=datetime.utcnow()
        )
        db.add(progress)
    
    db.commit()
    db.refresh(progress)
    
    return progress


def track_quiz_completion(
    db: Session,
    student_id: int,
    content_id: int,
    completion_percentage: int
):
    """
    Update progress based on quiz completion.
    
    Args:
        db: Database session
        student_id: Student user ID
        content_id: Content ID
        completion_percentage: Completion percentage (0-100)
    """
    progress = db.query(Progress).filter(
        Progress.student_id == student_id,
        Progress.content_id == content_id
    ).first()
    
    if progress:
        progress.progress_percentage = max(progress.progress_percentage, completion_percentage)
        progress.is_completed = completion_percentage >= 100
        progress.last_accessed = datetime.utcnow()
    else:
        progress = Progress(
            student_id=student_id,
            content_id=content_id,
            progress_percentage=completion_percentage,
            is_completed=completion_percentage >= 100,
            last_accessed=datetime.utcnow()
        )
        db.add(progress)
    
    db.commit()


def get_student_progress(
    db: Session,
    student_id: int,
    content_id: int = None
) -> List[Dict[str, Any]]:
    """
    Get progress for a student.
    
    Args:
        db: Database session
        student_id: Student user ID
        content_id: Optional specific content ID
    
    Returns:
        List of progress records with content details
    """
    query = db.query(Progress, Content).join(
        Content, Progress.content_id == Content.id
    ).filter(Progress.student_id == student_id)
    
    if content_id:
        query = query.filter(Progress.content_id == content_id)
    
    results = query.all()
    
    progress_list = []
    for progress, content in results:
        progress_list.append({
            "content_id": content.id,
            "content_title": content.title,
            "content_type": content.content_type,
            "progress_percentage": progress.progress_percentage,
            "is_completed": progress.is_completed,
            "time_spent": progress.time_spent,
            "last_accessed": progress.last_accessed
        })
    
    return progress_list


def get_completion_stats(db: Session, student_id: int) -> Dict[str, Any]:
    """
    Get completion statistics for a student.
    
    Args:
        db: Database session
        student_id: Student user ID
    
    Returns:
        Dict with completion stats
    """
    total_content = db.query(func.count(Progress.id)).filter(
        Progress.student_id == student_id
    ).scalar() or 0
    
    completed_content = db.query(func.count(Progress.id)).filter(
        Progress.student_id == student_id,
        Progress.is_completed == True
    ).scalar() or 0
    
    total_time = db.query(func.sum(Progress.time_spent)).filter(
        Progress.student_id == student_id
    ).scalar() or 0
    
    avg_progress = db.query(func.avg(Progress.progress_percentage)).filter(
        Progress.student_id == student_id
    ).scalar() or 0
    
    return {
        "total_content_accessed": total_content,
        "completed_content": completed_content,
        "completion_rate": (completed_content / total_content * 100) if total_content > 0 else 0,
        "total_time_spent_seconds": total_time,
        "total_time_spent_hours": round(total_time / 3600, 2),
        "average_progress": round(avg_progress, 2)
    }


def get_recent_activity(
    db: Session,
    student_id: int,
    limit: int = 10
) -> List[Dict[str, Any]]:
    """
    Get recent activity for a student.
    
    Args:
        db: Database session
        student_id: Student user ID
        limit: Number of recent activities
    
    Returns:
        List of recent activities
    """
    recent = db.query(Progress, Content).join(
        Content, Progress.content_id == Content.id
    ).filter(
        Progress.student_id == student_id
    ).order_by(
        Progress.last_accessed.desc()
    ).limit(limit).all()
    
    activities = []
    for progress, content in recent:
        activities.append({
            "content_id": content.id,
            "content_title": content.title,
            "content_type": content.content_type,
            "progress_percentage": progress.progress_percentage,
            "last_accessed": progress.last_accessed,
            "time_spent_minutes": round(progress.time_spent / 60, 2)
        })
    
    return activities

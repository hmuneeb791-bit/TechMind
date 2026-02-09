"""
Dashboard data aggregation for different user roles.
"""
from typing import Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func
from db.models import User, Content, Progress, Message, UserRole
from .analytics_engine import AnalyticsEngine
from .progress_tracker import get_completion_stats, get_recent_activity


def get_student_dashboard(db: Session, student_id: int) -> Dict[str, Any]:
    """
    Get dashboard data for a student.
    
    Args:
        db: Database session
        student_id: Student user ID
    
    Returns:
        Dashboard data
    """
    # Get completion stats
    completion_stats = get_completion_stats(db, student_id)
    
    # Get recent activity
    recent_activity = get_recent_activity(db, student_id, limit=5)
    
    # Get analytics engine
    analytics = AnalyticsEngine(db)
    student_analytics = analytics.get_student_analytics(student_id)
    
    # Get recommended content (simple: most popular)
    recommended = db.query(Content).join(
        Progress, Content.id == Progress.content_id
    ).group_by(
        Content.id
    ).order_by(
        func.count(Progress.id).desc()
    ).limit(5).all()
    
    recommended_list = [{
        "id": c.id,
        "title": c.title,
        "content_type": c.content_type,
        "category": c.category
    } for c in recommended]
    
    return {
        "completion_stats": completion_stats,
        "recent_activity": recent_activity,
        "analytics": student_analytics,
        "recommended_content": recommended_list
    }


def get_teacher_dashboard(db: Session, teacher_id: int) -> Dict[str, Any]:
    """
    Get dashboard data for a teacher.
    
    Args:
        db: Database session
        teacher_id: Teacher user ID
    
    Returns:
        Dashboard data
    """
    # Get class analytics
    analytics = AnalyticsEngine(db)
    class_analytics = analytics.get_class_analytics(teacher_id)
    
    # Get total content uploaded by teacher
    uploaded_content = db.query(func.count(Content.id)).filter(
        Content.uploaded_by == teacher_id
    ).scalar() or 0
    
    # Get most accessed content
    popular_content = db.query(
        Content,
        func.count(Progress.id).label('access_count')
    ).outerjoin(
        Progress, Content.id == Progress.content_id
    ).filter(
        Content.uploaded_by == teacher_id
    ).group_by(
        Content.id
    ).order_by(
        func.count(Progress.id).desc()
    ).limit(5).all()
    
    popular_list = [{
        "id": content.id,
        "title": content.title,
        "content_type": content.content_type,
        "access_count": access_count
    } for content, access_count in popular_content]
    
    # Get recent student activity
    recent_student_activity = db.query(
        Progress, User, Content
    ).join(
        User, Progress.student_id == User.id
    ).join(
        Content, Progress.content_id == Content.id
    ).filter(
        Content.uploaded_by == teacher_id
    ).order_by(
        Progress.last_accessed.desc()
    ).limit(10).all()
    
    activity_list = [{
        "student_username": user.username,
        "content_title": content.title,
        "progress_percentage": progress.progress_percentage,
        "last_accessed": progress.last_accessed
    } for progress, user, content in recent_student_activity]
    
    return {
        "class_analytics": class_analytics,
        "uploaded_content_count": uploaded_content,
        "popular_content": popular_list,
        "recent_student_activity": activity_list
    }


def get_admin_dashboard(db: Session) -> Dict[str, Any]:
    """
    Get dashboard data for admin.
    
    Args:
        db: Database session
    
    Returns:
        Dashboard data
    """
    # User statistics
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_students = db.query(func.count(User.id)).filter(User.role == UserRole.STUDENT).scalar() or 0
    total_teachers = db.query(func.count(User.id)).filter(User.role == UserRole.TEACHER).scalar() or 0
    total_admins = db.query(func.count(User.id)).filter(User.role == UserRole.ADMIN).scalar() or 0
    
    # Content statistics
    total_content = db.query(func.count(Content.id)).scalar() or 0
    active_content = db.query(func.count(Content.id)).filter(Content.is_active == True).scalar() or 0
    
    content_by_type = db.query(
        Content.content_type,
        func.count(Content.id)
    ).group_by(
        Content.content_type
    ).all()
    
    content_breakdown = {ctype: count for ctype, count in content_by_type}
    
    # Activity statistics
    total_progress_records = db.query(func.count(Progress.id)).scalar() or 0
    completed_items = db.query(func.count(Progress.id)).filter(Progress.is_completed == True).scalar() or 0
    
    # Message statistics
    total_messages = db.query(func.count(Message.id)).scalar() or 0
    
    # Most active students
    active_students = db.query(
        User.username,
        func.count(Progress.id).label('activity_count')
    ).join(
        Progress, User.id == Progress.student_id
    ).group_by(
        User.id
    ).order_by(
        func.count(Progress.id).desc()
    ).limit(10).all()
    
    active_students_list = [{
        "username": username,
        "activity_count": count
    } for username, count in active_students]
    
    return {
        "user_stats": {
            "total_users": total_users,
            "total_students": total_students,
            "total_teachers": total_teachers,
            "total_admins": total_admins
        },
        "content_stats": {
            "total_content": total_content,
            "active_content": active_content,
            "content_by_type": content_breakdown
        },
        "activity_stats": {
            "total_progress_records": total_progress_records,
            "completed_items": completed_items,
            "completion_rate": round((completed_items / total_progress_records * 100) if total_progress_records > 0 else 0, 2)
        },
        "messaging_stats": {
            "total_messages": total_messages
        },
        "most_active_students": active_students_list
    }

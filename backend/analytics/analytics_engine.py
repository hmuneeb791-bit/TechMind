"""
Analytics engine for learning insights.
"""
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, timedelta
from db.models import User, Progress, QuizResult, Content


class AnalyticsEngine:
    """Generate analytics and insights for learning data."""
    
    def __init__(self, db: Session):
        self.db = db
    
    def get_student_analytics(self, student_id: int) -> Dict[str, Any]:
        """
        Generate comprehensive analytics for a student.
        
        Args:
            student_id: Student user ID
        
        Returns:
            Dict with analytics data
        """
        # Get user
        user = self.db.query(User).filter(User.id == student_id).first()
        if not user:
            return {"error": "Student not found"}
        
        # Overall stats
        total_content = self.db.query(func.count(Progress.id)).filter(
            Progress.student_id == student_id
        ).scalar() or 0
        
        completed = self.db.query(func.count(Progress.id)).filter(
            Progress.student_id == student_id,
            Progress.is_completed == True
        ).scalar() or 0
        
        total_time = self.db.query(func.sum(Progress.time_spent)).filter(
            Progress.student_id == student_id
        ).scalar() or 0
        
        # Quiz performance
        quiz_stats = self._get_quiz_stats(student_id)
        
        # Learning streak
        streak = self._calculate_streak(student_id)
        
        # Content breakdown
        content_breakdown = self._get_content_breakdown(student_id)
        
        # Weekly activity
        weekly_activity = self._get_weekly_activity(student_id)
        
        return {
            "student_id": student_id,
            "username": user.username,
            "overall_stats": {
                "total_content_accessed": total_content,
                "completed_content": completed,
                "completion_rate": round((completed / total_content * 100) if total_content > 0 else 0, 2),
                "total_hours_spent": round(total_time / 3600, 2)
            },
            "quiz_performance": quiz_stats,
            "learning_streak": streak,
            "content_breakdown": content_breakdown,
            "weekly_activity": weekly_activity
        }
    
    def _get_quiz_stats(self, student_id: int) -> Dict[str, Any]:
        """Get quiz performance statistics."""
        quizzes = self.db.query(QuizResult).filter(
            QuizResult.student_id == student_id
        ).all()
        
        if not quizzes:
            return {
                "total_quizzes": 0,
                "average_score": 0,
                "highest_score": 0,
                "lowest_score": 0
            }
        
        scores = [q.score for q in quizzes]
        
        return {
            "total_quizzes": len(quizzes),
            "average_score": round(sum(scores) / len(scores), 2),
            "highest_score": max(scores),
            "lowest_score": min(scores)
        }
    
    def _calculate_streak(self, student_id: int) -> Dict[str, Any]:
        """Calculate learning streak (consecutive days with activity)."""
        # Get all progress records ordered by date
        progress_records = self.db.query(Progress.last_accessed).filter(
            Progress.student_id == student_id
        ).order_by(Progress.last_accessed.desc()).all()
        
        if not progress_records:
            return {"current_streak": 0, "longest_streak": 0}
        
        # Extract unique dates
        dates = set()
        for record in progress_records:
            dates.add(record.last_accessed.date())
        
        dates = sorted(dates, reverse=True)
        
        # Calculate current streak
        current_streak = 0
        today = datetime.utcnow().date()
        
        for i, date in enumerate(dates):
            expected_date = today - timedelta(days=i)
            if date == expected_date:
                current_streak += 1
            else:
                break
        
        # Calculate longest streak
        longest_streak = 1
        temp_streak = 1
        
        for i in range(1, len(dates)):
            if (dates[i-1] - dates[i]).days == 1:
                temp_streak += 1
                longest_streak = max(longest_streak, temp_streak)
            else:
                temp_streak = 1
        
        return {
            "current_streak": current_streak,
            "longest_streak": longest_streak,
            "last_activity": dates[0].isoformat() if dates else None
        }
    
    def _get_content_breakdown(self, student_id: int) -> Dict[str, int]:
        """Get breakdown of content by type."""
        breakdown = self.db.query(
            Content.content_type,
            func.count(Progress.id)
        ).join(
            Progress, Content.id == Progress.content_id
        ).filter(
            Progress.student_id == student_id
        ).group_by(
            Content.content_type
        ).all()
        
        return {content_type: count for content_type, count in breakdown}
    
    def _get_weekly_activity(self, student_id: int, weeks: int = 4) -> List[Dict[str, Any]]:
        """Get weekly activity summary."""
        cutoff_date = datetime.utcnow() - timedelta(weeks=weeks)
        
        progress_records = self.db.query(Progress).filter(
            Progress.student_id == student_id,
            Progress.last_accessed >= cutoff_date
        ).all()
        
        # Group by week
        weekly_data = {}
        
        for record in progress_records:
            week_start = record.last_accessed - timedelta(days=record.last_accessed.weekday())
            week_key = week_start.date().isoformat()
            
            if week_key not in weekly_data:
                weekly_data[week_key] = {
                    "week_start": week_key,
                    "content_accessed": 0,
                    "time_spent_hours": 0
                }
            
            weekly_data[week_key]["content_accessed"] += 1
            weekly_data[week_key]["time_spent_hours"] += record.time_spent / 3600
        
        # Convert to list and sort
        weekly_list = list(weekly_data.values())
        weekly_list.sort(key=lambda x: x["week_start"])
        
        # Round time
        for week in weekly_list:
            week["time_spent_hours"] = round(week["time_spent_hours"], 2)
        
        return weekly_list
    
    def get_class_analytics(self, teacher_id: int) -> Dict[str, Any]:
        """
        Generate analytics for all students under a teacher.
        
        Args:
            teacher_id: Teacher user ID
        
        Returns:
            Dict with class-wide analytics
        """
        # Get all students (simplified - in production, would filter by teacher)
        students = self.db.query(User).filter(User.role == "student").all()
        
        total_students = len(students)
        active_students = 0
        
        student_stats = []
        
        for student in students:
            progress_count = self.db.query(func.count(Progress.id)).filter(
                Progress.student_id == student.id
            ).scalar() or 0
            
            if progress_count > 0:
                active_students += 1
            
            completed = self.db.query(func.count(Progress.id)).filter(
                Progress.student_id == student.id,
                Progress.is_completed == True
            ).scalar() or 0
            
            student_stats.append({
                "student_id": student.id,
                "username": student.username,
                "content_accessed": progress_count,
                "completed_content": completed
            })
        
        # Sort by content accessed
        student_stats.sort(key=lambda x: x["content_accessed"], reverse=True)
        
        return {
            "total_students": total_students,
            "active_students": active_students,
            "engagement_rate": round((active_students / total_students * 100) if total_students > 0 else 0, 2),
            "top_students": student_stats[:10]
        }

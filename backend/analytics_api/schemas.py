from pydantic import BaseModel
from typing import Optional, Dict, Any


class ProgressTrackRequest(BaseModel):
    """Schema for tracking progress."""
    content_id: int
    time_spent: Optional[int] = 0  # seconds
    progress_percentage: Optional[int] = None  # 0-100


class AnalyticsResponse(BaseModel):
    """Schema for analytics response."""
    student_id: int
    data: Dict[str, Any]


class DashboardResponse(BaseModel):
    """Schema for dashboard response."""
    role: str
    data: Dict[str, Any]

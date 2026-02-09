from pydantic import BaseModel
from typing import List, Dict, Any, Optional


class QuizCreate(BaseModel):
    """Schema for creating a quiz."""
    content_id: int
    title: str
    questions: List[Dict[str, Any]]
    time_limit: Optional[int] = None
    passing_score: int = 70


class QuizGenerateRequest(BaseModel):
    """Schema for generating quiz from content."""
    content_id: int
    num_questions: int = 5
    difficulty: str = "medium"


class QuizSubmit(BaseModel):
    """Schema for submitting quiz answers."""
    quiz_id: int
    answers: Dict[str, str]
    time_taken: int  # seconds


class QuizResponse(BaseModel):
    """Schema for quiz response."""
    id: int
    content_id: int
    title: str
    questions: str  # JSON string
    time_limit: Optional[int]
    passing_score: int
    created_at: Any
    
    class Config:
        from_attributes = True


class QuizResultResponse(BaseModel):
    """Schema for quiz result response."""
    id: int
    quiz_id: int
    student_id: int
    score: float
    passed: bool
    time_taken: int
    submitted_at: Any
    
    class Config:
        from_attributes = True


class SearchRequest(BaseModel):
    """Schema for search request."""
    query: str
    search_types: Optional[List[str]] = None
    limit: int = 20

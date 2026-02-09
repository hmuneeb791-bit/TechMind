from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from config.database import get_db
from auth.dependencies import get_current_user, require_role
from db.models import User, UserRole
from quiz.quiz_service import (
    create_quiz,
    get_quiz,
    get_quizzes_by_content,
    submit_quiz_answer,
    get_quiz_results,
    get_student_quiz_history
)
from quiz.quiz_generator import generate_quiz_from_content
from utils.search import global_search, search_content_by_type
from .schemas import (
    QuizCreate,
    QuizGenerateRequest,
    QuizSubmit,
    QuizResponse,
    QuizResultResponse,
    SearchRequest
)

router = APIRouter(prefix="/features", tags=["Advanced Features"])


# Quiz Endpoints

@router.post("/quiz/create", response_model=QuizResponse)
async def create_new_quiz(
    quiz_data: QuizCreate,
    current_user: User = Depends(require_role([UserRole.ADMIN, UserRole.TEACHER])),
    db: Session = Depends(get_db)
):
    """
    Create a new quiz.
    
    - Requires teacher or admin role
    - Questions should be in proper format
    """
    quiz = create_quiz(
        db=db,
        content_id=quiz_data.content_id,
        title=quiz_data.title,
        questions=quiz_data.questions,
        created_by=current_user.id,
        time_limit=quiz_data.time_limit,
        passing_score=quiz_data.passing_score
    )
    
    return quiz


@router.post("/quiz/generate")
async def generate_quiz(
    request: QuizGenerateRequest,
    current_user: User = Depends(require_role([UserRole.ADMIN, UserRole.TEACHER])),
    db: Session = Depends(get_db)
):
    """
    Generate quiz from content using AI.
    
    - Requires teacher or admin role
    - Uses AI to create questions based on content
    """
    result = await generate_quiz_from_content(
        db=db,
        content_id=request.content_id,
        num_questions=request.num_questions,
        difficulty=request.difficulty
    )
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result.get("error")
        )
    
    return result


@router.get("/quiz/{quiz_id}", response_model=QuizResponse)
async def get_quiz_details(
    quiz_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get quiz details."""
    quiz = get_quiz(db, quiz_id)
    
    if not quiz:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Quiz not found"
        )
    
    return quiz


@router.get("/quiz/content/{content_id}", response_model=List[QuizResponse])
async def get_content_quizzes(
    content_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all quizzes for a content item."""
    quizzes = get_quizzes_by_content(db, content_id)
    return quizzes


@router.post("/quiz/submit", response_model=QuizResultResponse)
async def submit_quiz(
    submission: QuizSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submit quiz answers.
    
    - Calculates score automatically
    - Records result in database
    - Returns result with pass/fail status
    """
    try:
        result = submit_quiz_answer(
            db=db,
            quiz_id=submission.quiz_id,
            student_id=current_user.id,
            answers=submission.answers,
            time_taken=submission.time_taken
        )
        
        return result
    
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.get("/quiz/results/{quiz_id}", response_model=List[QuizResultResponse])
async def get_quiz_result(
    quiz_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get results for a specific quiz."""
    results = get_quiz_results(db, quiz_id=quiz_id, student_id=current_user.id)
    return results


@router.get("/quiz/history")
async def get_my_quiz_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get quiz history for current user."""
    history = get_student_quiz_history(db, current_user.id)
    return {"quiz_history": history}


# Search Endpoints

@router.post("/search")
async def search_all(
    request: SearchRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Global search across all content.
    
    - Search content, messages, documents
    - Semantic search for documents
    - Keyword search for others
    """
    results = global_search(
        db=db,
        query=request.query,
        search_types=request.search_types,
        limit=request.limit
    )
    
    return results


@router.get("/search/content")
async def search_content(
    content_type: str = Query(..., description="Content type: pdf, video, image, audio"),
    q: str = Query(None, description="Search query"),
    category: str = Query(None, description="Category filter"),
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Search content by type.
    
    - Filter by content type
    - Optional text search
    - Optional category filter
    """
    results = search_content_by_type(
        db=db,
        content_type=content_type,
        query=q,
        category=category,
        limit=limit
    )
    
    return {
        "content_type": content_type,
        "query": q,
        "category": category,
        "results_found": len(results),
        "results": results
    }

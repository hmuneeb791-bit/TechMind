"""
Quiz service for creating and managing assessments.
"""
import json
from typing import Dict, Any, List, Optional
from datetime import datetime
from sqlalchemy.orm import Session
from db.models import Quiz, QuizResult, User, Content


def create_quiz(
    db: Session,
    content_id: int,
    title: str,
    questions: List[Dict[str, Any]],
    created_by: int,
    time_limit: Optional[int] = None,
    passing_score: int = 70
) -> Quiz:
    """
    Create a new quiz.
    
    Args:
        db: Database session
        content_id: Associated content ID
        title: Quiz title
        questions: List of question dicts
        created_by: Creator user ID
        time_limit: Time limit in minutes
        passing_score: Minimum passing score
    
    Returns:
        Quiz object
    """
    quiz = Quiz(
        content_id=content_id,
        title=title,
        questions=json.dumps(questions),
        created_by=created_by,
        time_limit=time_limit,
        passing_score=passing_score
    )
    
    db.add(quiz)
    db.commit()
    db.refresh(quiz)
    
    return quiz


def get_quiz(db: Session, quiz_id: int) -> Optional[Quiz]:
    """Get quiz by ID."""
    return db.query(Quiz).filter(Quiz.id == quiz_id).first()


def get_quizzes_by_content(db: Session, content_id: int) -> List[Quiz]:
    """Get all quizzes for a content item."""
    return db.query(Quiz).filter(
        Quiz.content_id == content_id,
        Quiz.is_active == True
    ).all()


def submit_quiz_answer(
    db: Session,
    quiz_id: int,
    student_id: int,
    answers: Dict[str, Any],
    time_taken: int
) -> QuizResult:
    """
    Submit quiz answers and calculate score.
    
    Args:
        db: Database session
        quiz_id: Quiz ID
        student_id: Student user ID
        answers: Student answers dict
        time_taken: Time taken in seconds
    
    Returns:
        QuizResult object
    """
    # Get quiz
    quiz = db.query(Quiz).filter(Quiz.id == quiz_id).first()
    if not quiz:
        raise ValueError("Quiz not found")
    
    # Parse questions
    questions = json.loads(quiz.questions)
    
    # Calculate score
    total_questions = len(questions)
    correct_answers = 0
    
    for i, question in enumerate(questions):
        question_id = str(i)
        student_answer = answers.get(question_id)
        correct_answer = question.get("correct_answer")
        
        if student_answer == correct_answer:
            correct_answers += 1
    
    score = (correct_answers / total_questions * 100) if total_questions > 0 else 0
    passed = score >= quiz.passing_score
    
    # Create result
    result = QuizResult(
        quiz_id=quiz_id,
        student_id=student_id,
        score=round(score, 2),
        answers=json.dumps(answers),
        time_taken=time_taken,
        passed=passed
    )
    
    db.add(result)
    db.commit()
    db.refresh(result)
    
    return result


def get_quiz_results(
    db: Session,
    quiz_id: int = None,
    student_id: int = None
) -> List[QuizResult]:
    """
    Get quiz results.
    
    Args:
        db: Database session
        quiz_id: Optional quiz ID filter
        student_id: Optional student ID filter
    
    Returns:
        List of quiz results
    """
    query = db.query(QuizResult)
    
    if quiz_id:
        query = query.filter(QuizResult.quiz_id == quiz_id)
    
    if student_id:
        query = query.filter(QuizResult.student_id == student_id)
    
    return query.order_by(QuizResult.submitted_at.desc()).all()


def get_student_quiz_history(db: Session, student_id: int) -> List[Dict[str, Any]]:
    """
    Get quiz history for a student.
    
    Args:
        db: Database session
        student_id: Student user ID
    
    Returns:
        List of quiz attempts with details
    """
    results = db.query(QuizResult, Quiz).join(
        Quiz, QuizResult.quiz_id == Quiz.id
    ).filter(
        QuizResult.student_id == student_id
    ).order_by(
        QuizResult.submitted_at.desc()
    ).all()
    
    history = []
    for result, quiz in results:
        history.append({
            "quiz_id": quiz.id,
            "quiz_title": quiz.title,
            "score": result.score,
            "passed": result.passed,
            "time_taken": result.time_taken,
            "submitted_at": result.submitted_at
        })
    
    return history

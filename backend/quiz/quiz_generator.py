"""
AI-powered quiz generator.
"""
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from db.models import Content, Document
from utils.ai_engine import ai_engine
from rag.retrieval import get_relevant_chunks


async def generate_quiz_from_content(
    db: Session,
    content_id: int,
    num_questions: int = 5,
    difficulty: str = "medium"
) -> Dict[str, Any]:
    """
    Generate quiz questions from content using AI.
    
    Args:
        db: Database session
        content_id: Content ID to generate quiz from
        num_questions: Number of questions to generate
        difficulty: Difficulty level (easy, medium, hard)
    
    Returns:
        Dict with quiz questions
    """
    # Get content
    content = db.query(Content).filter(Content.id == content_id).first()
    if not content:
        return {"success": False, "error": "Content not found"}
    
    # Get document chunks for this content
    documents = db.query(Document).filter(
        Document.content_id == content_id
    ).limit(5).all()
    
    if not documents:
        return {"success": False, "error": "No documents found for this content"}
    
    # Combine chunks for context
    context = "\n\n".join([doc.text_content for doc in documents[:3]])
    
    # Generate quiz using AI
    system_prompt = f"""You are an educational assessment expert. Generate {num_questions} multiple-choice questions based on the provided content.

Difficulty level: {difficulty}

For each question, provide:
1. The question text
2. Four answer options (A, B, C, D)
3. The correct answer (letter only)
4. A brief explanation

Format your response as a JSON array of question objects."""
    
    user_prompt = f"""Based on this educational content, generate {num_questions} multiple-choice questions:

{context}

Return a JSON array with this structure:
[
  {{
    "question": "Question text?",
    "options": {{
      "A": "Option A",
      "B": "Option B",
      "C": "Option C",
      "D": "Option D"
    }},
    "correct_answer": "A",
    "explanation": "Why this is correct"
  }}
]"""
    
    # Generate questions
    ai_response = await ai_engine.generate(
        prompt=user_prompt,
        system_prompt=system_prompt,
        temperature=0.7,
        max_tokens=2000
    )
    
    if not ai_response["success"]:
        return {"success": False, "error": ai_response.get("error")}
    
    try:
        # Try to parse JSON from response
        import json
        import re
        
        response_text = ai_response["response"]
        
        # Extract JSON array from response
        json_match = re.search(r'\[.*\]', response_text, re.DOTALL)
        if json_match:
            questions = json.loads(json_match.group(0))
        else:
            # Fallback: create simple structure
            questions = [{
                "question": "Sample question based on content",
                "options": {
                    "A": "Option A",
                    "B": "Option B",
                    "C": "Option C",
                    "D": "Option D"
                },
                "correct_answer": "A",
                "explanation": "This is sample question"
            }] * num_questions
        
        return {
            "success": True,
            "title": f"Quiz: {content.title}",
            "questions": questions,
            "content_id": content_id
        }
    
    except Exception as e:
        return {
            "success": False,
            "error": f"Failed to parse quiz questions: {str(e)}"
        }

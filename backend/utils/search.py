"""
Global search across content, messages, and documents.
"""
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import or_
from db.models import Content, Message, Document, User
from rag.retrieval import search_documents


def global_search(
    db: Session,
    query: str,
    search_types: List[str] = None,
    limit: int = 20
) -> Dict[str, Any]:
    """
    Search across all content types.
    
    Args:
        db: Database session
        query: Search query
        search_types: Types to search (content, messages, documents, users)
        limit: Max results per type
    
    Returns:
        Dict with search results by type
    """
    if search_types is None:
        search_types = ["content", "messages", "documents"]
    
    results = {}
    
    # Search content
    if "content" in search_types:
        content_results = db.query(Content).filter(
            or_(
                Content.title.contains(query),
                Content.description.contains(query),
                Content.category.contains(query)
            ),
            Content.is_active == True
        ).limit(limit).all()
        
        results["content"] = [{
            "id": c.id,
            "title": c.title,
            "description": c.description,
            "type": c.content_type,
            "category": c.category
        } for c in content_results]
    
    # Search messages
    if "messages" in search_types:
        message_results = db.query(Message).filter(
            Message.content.contains(query)
        ).limit(limit).all()
        
        results["messages"] = [{
            "id": m.id,
            "room_id": m.room_id,
            "content": m.content[:200],  # Truncate
            "sender_id": m.sender_id,
            "created_at": m.created_at
        } for m in message_results]
    
    # Search documents (semantic search via RAG)
    if "documents" in search_types:
        doc_results = search_documents(db, query, top_k=limit)
        results["documents"] = doc_results
    
    # Search users (optional)
    if "users" in search_types:
        user_results = db.query(User).filter(
            or_(
                User.username.contains(query),
                User.email.contains(query)
            )
        ).limit(limit).all()
        
        results["users"] = [{
            "id": u.id,
            "username": u.username,
            "role": u.role.value
        } for u in user_results]
    
    # Add summary
    total_results = sum(len(v) for v in results.values())
    
    return {
        "query": query,
        "total_results": total_results,
        "results": results
    }


def search_content_by_type(
    db: Session,
    content_type: str,
    query: str = None,
    category: str = None,
    limit: int = 50
) -> List[Dict[str, Any]]:
    """
    Search content filtered by type.
    
    Args:
        db: Database session
        content_type: Content type (pdf, video, image, audio)
        query: Optional text query
        category: Optional category filter
        limit: Max results
    
    Returns:
        List of matching content
    """
    filters = [
        Content.content_type == content_type,
        Content.is_active == True
    ]
    
    if query:
        filters.append(
            or_(
                Content.title.contains(query),
                Content.description.contains(query)
            )
        )
    
    if category:
        filters.append(Content.category == category)
    
    results = db.query(Content).filter(*filters).limit(limit).all()
    
    return [{
        "id": c.id,
        "title": c.title,
        "description": c.description,
        "file_path": c.file_path,
        "external_url": c.external_url,
        "category": c.category,
        "download_count": c.download_count
    } for c in results]

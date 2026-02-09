"""
Document retrieval and RAG query system.
"""
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from db.models import Document
from .embeddings import generate_embedding
from .vector_store import search_vector_store


def search_documents(
    db: Session,
    query: str,
    top_k: int = 5
) -> List[Dict[str, Any]]:
    """
    Search for relevant documents using semantic search.
    
    Args:
        db: Database session
        query: Search query
        top_k: Number of results to return
    
    Returns:
        List of documents with relevance scores
    """
    # Generate query embedding
    query_embedding = generate_embedding(query)
    
    # Search vector store
    results = search_vector_store(query_embedding, top_k)
    
    if not results:
        return []
    
    # Get documents from database
    documents = []
    for doc_id, distance in results:
        doc = db.query(Document).filter(Document.id == doc_id).first()
        
        if doc:
            # Convert L2 distance to similarity score (inverse)
            # Lower distance = higher similarity
            similarity = 1 / (1 + distance)
            
            documents.append({
                "id": doc.id,
                "title": doc.title,
                "content": doc.text_content,
                "chunk_index": doc.chunk_index,
                "content_id": doc.content_id,
                "similarity": similarity,
                "distance": distance
            })
    
    return documents


def get_relevant_chunks(
    db: Session,
    query: str,
    top_k: int = 3
) -> str:
    """
    Get relevant text chunks for RAG context.
    
    Args:
        db: Database session
        query: User query
        top_k: Number of chunks to retrieve
    
    Returns:
        Combined context string
    """
    documents = search_documents(db, query, top_k)
    
    if not documents:
        return ""
    
    # Combine chunks into context
    context_parts = []
    for i, doc in enumerate(documents, 1):
        context_parts.append(f"[Source {i}]: {doc['content']}")
    
    return "\n\n".join(context_parts)


def hybrid_search(
    db: Session,
    query: str,
    top_k: int = 5,
    keyword_weight: float = 0.3,
    semantic_weight: float = 0.7
) -> List[Dict[str, Any]]:
    """
    Hybrid search combining keyword and semantic search.
    
    Args:
        db: Database session
        query: Search query
        top_k: Number of results
        keyword_weight: Weight for keyword matching
        semantic_weight: Weight for semantic similarity
    
    Returns:
        List of documents with combined scores
    """
    # Semantic search
    semantic_results = search_documents(db, query, top_k * 2)
    
    # Keyword search (simple SQL LIKE)
    keyword_results = db.query(Document).filter(
        Document.text_content.contains(query)
    ).limit(top_k * 2).all()
    
    # Combine scores
    doc_scores = {}
    
    # Add semantic scores
    for doc in semantic_results:
        doc_scores[doc['id']] = {
            "document": doc,
            "semantic_score": doc['similarity'],
            "keyword_score": 0.0
        }
    
    # Add keyword scores
    for doc in keyword_results:
        if doc.id not in doc_scores:
            doc_scores[doc.id] = {
                "document": {
                    "id": doc.id,
                    "title": doc.title,
                    "content": doc.text_content,
                    "chunk_index": doc.chunk_index,
                    "content_id": doc.content_id
                },
                "semantic_score": 0.0,
                "keyword_score": 1.0
            }
        else:
            doc_scores[doc.id]["keyword_score"] = 1.0
    
    # Calculate combined scores
    results = []
    for doc_id, scores in doc_scores.items():
        combined_score = (
            scores["semantic_score"] * semantic_weight +
            scores["keyword_score"] * keyword_weight
        )
        
        result = scores["document"].copy()
        result["combined_score"] = combined_score
        result["semantic_score"] = scores["semantic_score"]
        result["keyword_score"] = scores["keyword_score"]
        
        results.append(result)
    
    # Sort by combined score
    results.sort(key=lambda x: x["combined_score"], reverse=True)
    
    return results[:top_k]

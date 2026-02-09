"""
Document ingestion pipeline for RAG system.
"""
from typing import List, Dict, Any
from pathlib import Path
from sqlalchemy.orm import Session
from db.models import Document, Embedding, Content
from utils.file_processing import process_pdf, chunk_text
from .embeddings import generate_embeddings_batch, embedding_to_json
from .vector_store import add_to_vector_store


def ingest_document(
    db: Session,
    content_id: int,
    file_path: str
) -> Dict[str, Any]:
    """
    Ingest a document into the RAG system.
    
    Steps:
    1. Process file (extract text)
    2. Chunk text
    3. Generate embeddings
    4. Store in database
    5. Index in vector store
    
    Args:
        db: Database session
        content_id: Content ID from content table
        file_path: Path to file
    
    Returns:
        Dict with ingestion results
    """
    try:
        # Get file extension
        ext = Path(file_path).suffix.lower()
        
        # Process based on file type
        if ext == '.pdf':
            result = process_pdf(file_path)
            
            if not result["success"]:
                return result
            
            # Combine text from all pages
            full_text = "\n\n".join([page["text"] for page in result["text_content"]])
        else:
            return {"success": False, "error": f"Unsupported file type: {ext}"}
        
        # Chunk text
        chunks = chunk_text(full_text, chunk_size=500, overlap=50)
        
        if not chunks:
            return {"success": False, "error": "No text extracted from document"}
        
        # Generate embeddings for all chunks (batched)
        embeddings = generate_embeddings_batch(chunks)
        
        # Store documents and embeddings
        document_ids = []
        
        for i, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
            # Create document entry
            doc = Document(
                content_id=content_id,
                title=f"{Path(file_path).stem} - Chunk {i+1}",
                text_content=chunk,
                chunk_index=i
            )
            db.add(doc)
            db.flush()  # Get document ID
            
            # Create embedding entry
            emb = Embedding(
                document_id=doc.id,
                embedding_vector=embedding_to_json(embedding),
                embedding_model="sentence-transformers/all-MiniLM-L6-v2"
            )
            db.add(emb)
            
            document_ids.append(doc.id)
        
        db.commit()
        
        # Add to FAISS vector store
        add_to_vector_store(document_ids, embeddings)
        
        return {
            "success": True,
            "chunks_created": len(chunks),
            "document_ids": document_ids,
            "embedding_dimension": len(embeddings[0]) if embeddings else 0
        }
    
    except Exception as e:
        db.rollback()
        return {"success": False, "error": f"Ingestion failed: {str(e)}"}


def process_and_store_content(db: Session, content_id: int) -> Dict[str, Any]:
    """
    Process content and store in RAG system.
    
    Args:
        db: Database session
        content_id: Content ID
    
    Returns:
        Processing result
    """
    # Get content
    content = db.query(Content).filter(Content.id == content_id).first()
    
    if not content:
        return {"success": False, "error": "Content not found"}
    
    if not content.file_path:
        return {"success": False, "error": "Content has no file (may be external link)"}
    
    # Check file exists
    if not Path(content.file_path).exists():
        return {"success": False, "error": "File not found on disk"}
    
    # Ingest document
    return ingest_document(db, content_id, content.file_path)


def delete_document_embeddings(db: Session, content_id: int) -> bool:
    """
    Delete all documents and embeddings for a content item.
    
    Args:
        db: Database session
        content_id: Content ID
    
    Returns:
        True if successful
    """
    try:
        # Get all documents for this content
        documents = db.query(Document).filter(Document.content_id == content_id).all()
        
        # Delete embeddings
        for doc in documents:
            db.query(Embedding).filter(Embedding.document_id == doc.id).delete()
        
        # Delete documents
        db.query(Document).filter(Document.content_id == content_id).delete()
        
        db.commit()
        return True
    
    except Exception:
        db.rollback()
        return False

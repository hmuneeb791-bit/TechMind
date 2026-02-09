"""
File processing utilities for content extraction.
"""
import fitz  # PyMuPDF
from pathlib import Path
from typing import List, Dict, Any, Optional
from PIL import Image
import io


def process_pdf(file_path: str) -> Dict[str, Any]:
    """
    Process PDF file and extract text and images.
    
    Args:
        file_path: Path to PDF file
    
    Returns:
        Dict containing text content and image paths
    """
    pdf_path = Path(file_path)
    
    if not pdf_path.exists():
        raise FileNotFoundError(f"PDF not found: {file_path}")
    
    try:
        doc = fitz.open(pdf_path)
        
        text_content = []
        images = []
        
        for page_num in range(len(doc)):
            page = doc[page_num]
            
            # Extract text
            text = page.get_text()
            if text.strip():
                text_content.append({
                    "page": page_num + 1,
                    "text": text.strip()
                })
            
            # Extract images
            image_list = page.get_images()
            for img_index, img in enumerate(image_list):
                xref = img[0]
                base_image = doc.extract_image(xref)
                
                images.append({
                    "page": page_num + 1,
                    "index": img_index,
                    "format": base_image["ext"],
                    "data": base_image["image"]
                })
        
        doc.close()
        
        return {
            "success": True,
            "filename": pdf_path.name,
            "total_pages": len(doc),
            "text_content": text_content,
            "images": images,
            "total_images": len(images)
        }
    
    except Exception as e:
        return {
            "success": False,
            "error": f"Error processing PDF: {str(e)}"
        }


def extract_text_from_image(image_data: bytes) -> str:
    """
    Extract text from image using OCR (placeholder).
    
    Note: Tesseract OCR would be used here, but requires system installation.
    This is a placeholder that returns empty string.
    """
    # TODO: Implement Tesseract OCR when system dependencies are installed
    # import pytesseract
    # image = Image.open(io.BytesIO(image_data))
    # text = pytesseract.image_to_string(image)
    # return text
    
    return ""


def chunk_text(text: str, chunk_size: int = 500, overlap: int = 50) -> List[str]:
    """
    Chunk text into smaller segments with overlap.
    
    Args:
        text: Text to chunk
        chunk_size: Maximum characters per chunk
        overlap: Number of overlapping characters between chunks
    
    Returns:
        List of text chunks
    """
    if len(text) <= chunk_size:
        return [text]
    
    chunks = []
    start = 0
    
    while start < len(text):
        end = start + chunk_size
        
        # Try to break at sentence boundary
        if end < len(text):
            # Look for sentence end markers
            for marker in ['. ', '! ', '? ', '\n']:
                last_marker = text.rfind(marker, start, end)
                if last_marker != -1:
                    end = last_marker + 1
                    break
        
        chunks.append(text[start:end].strip())
        start = end - overlap
    
    return chunks


def get_file_metadata(file_path: str) -> Dict[str, Any]:
    """
    Get metadata for a file.
    
    Args:
        file_path: Path to file
    
    Returns:
        Dict containing file metadata
    """
    path = Path(file_path)
    
    if not path.exists():
        return {"success": False, "error": "File not found"}
    
    stat = path.stat()
    
    return {
        "success": True,
        "filename": path.name,
        "extension": path.suffix,
        "size_bytes": stat.st_size,
        "size_mb": round(stat.st_size / (1024 * 1024), 2),
        "modified": stat.st_mtime
    }

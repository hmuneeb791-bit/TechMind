"""
Embedding generation for RAG system.
"""
import json
import numpy as np
from typing import List
from sentence_transformers import SentenceTransformer
from config.settings import settings


class EmbeddingGenerator:
    """Generate text embeddings using sentence-transformers."""
    
    def __init__(self):
        self.model_name = settings.EMBEDDING_MODEL
        self.model = None
    
    def load_model(self):
        """Lazy load the embedding model."""
        if self.model is None:
            self.model = SentenceTransformer(self.model_name)
    
    def generate(self, text: str) -> List[float]:
        """
        Generate embedding for a single text.
        
        Args:
            text: Input text
        
        Returns:
            Embedding vector as list of floats
        """
        self.load_model()
        embedding = self.model.encode(text, convert_to_numpy=True)
        return embedding.tolist()
    
    def generate_batch(self, texts: List[str]) -> List[List[float]]:
        """
        Generate embeddings for multiple texts (batched for efficiency).
        
        Args:
            texts: List of input texts
        
        Returns:
            List of embedding vectors
        """
        self.load_model()
        embeddings = self.model.encode(texts, convert_to_numpy=True, show_progress_bar=True)
        return embeddings.tolist()
    
    def get_dimension(self) -> int:
        """Get embedding dimension."""
        self.load_model()
        return self.model.get_sentence_embedding_dimension()


# Global instance
_embedding_generator = EmbeddingGenerator()


def generate_embedding(text: str) -> List[float]:
    """Generate embedding for text."""
    return _embedding_generator.generate(text)


def generate_embeddings_batch(texts: List[str]) -> List[List[float]]:
    """Generate embeddings for multiple texts."""
    return _embedding_generator.generate_batch(texts)


def get_embedding_dimension() -> int:
    """Get embedding dimension."""
    return _embedding_generator.get_dimension()


def embedding_to_json(embedding: List[float]) -> str:
    """Convert embedding list to JSON string for database storage."""
    return json.dumps(embedding)


def json_to_embedding(json_str: str) -> List[float]:
    """Convert JSON string back to embedding list."""
    return json.loads(json_str)


def cosine_similarity(embedding1: List[float], embedding2: List[float]) -> float:
    """
    Calculate cosine similarity between two embeddings.
    
    Args:
        embedding1: First embedding vector
        embedding2: Second embedding vector
    
    Returns:
        Similarity score (0 to 1)
    """
    vec1 = np.array(embedding1)
    vec2 = np.array(embedding2)
    
    dot_product = np.dot(vec1, vec2)
    norm1 = np.linalg.norm(vec1)
    norm2 = np.linalg.norm(vec2)
    
    if norm1 == 0 or norm2 == 0:
        return 0.0
    
    similarity = dot_product / (norm1 * norm2)
    return float(similarity)

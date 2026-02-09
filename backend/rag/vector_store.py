"""
Vector store management using FAISS.
"""
import os
import pickle
import numpy as np
from pathlib import Path
from typing import List, Tuple
from config.settings import settings

try:
    import faiss
    FAISS_AVAILABLE = True
except ImportError:
    FAISS_AVAILABLE = False
    print("[WARNING] FAISS not installed. Vector search will not be available.")


class VectorStore:
    """Manage FAISS vector store for similarity search."""
    
    def __init__(self):
        self.store_path = Path(settings.VECTOR_STORE_PATH)
        self.store_path.mkdir(parents=True, exist_ok=True)
        
        self.index_file = self.store_path / "faiss.index"
        self.mapping_file = self.store_path / "id_mapping.pkl"
        
        self.index = None
        self.id_mapping = []  # Maps FAISS index to document IDs
        self.dimension = 384  # all-MiniLM-L6-v2 dimension
        
    
    def load_or_create_index(self):
        """Load existing index or create new one."""
        if not FAISS_AVAILABLE:
            return
        
        if self.index_file.exists() and self.mapping_file.exists():
            # Load existing index
            self.index = faiss.read_index(str(self.index_file))
            with open(self.mapping_file, 'rb') as f:
                self.id_mapping = pickle.load(f)
        else:
            # Create new index
            self.index = faiss.IndexFlatL2(self.dimension)
            self.id_mapping = []
    
    def add(self, document_ids: List[int], embeddings: List[List[float]]):
        """
        Add embeddings to vector store.
        
        Args:
            document_ids: List of document IDs
            embeddings: List of embedding vectors
        """
        if not FAISS_AVAILABLE:
            return
        
        self.load_or_create_index()
        
        # Convert to numpy array
        vectors = np.array(embeddings).astype('float32')
        
        # Add to index
        self.index.add(vectors)
        
        # Update mapping
        self.id_mapping.extend(document_ids)
        
        # Save index
        faiss.write_index(self.index, str(self.index_file))
        with open(self.mapping_file, 'wb') as f:
            pickle.dump(self.id_mapping, f)
    
    def search(
        self,
        query_embedding: List[float],
        top_k: int = 5
    ) -> List[Tuple[int, float]]:
        """
        Search for similar documents.
        
        Args:
            query_embedding: Query embedding vector
            top_k: Number of results to return
        
        Returns:
            List of (document_id, distance) tuples
        """
        if not FAISS_AVAILABLE:
            return []
        
        self.load_or_create_index()
        
        if self.index.ntotal == 0:
            return []
        
        # Convert to numpy array
        query_vector = np.array([query_embedding]).astype('float32')
        
        # Search
        distances, indices = self.index.search(query_vector, min(top_k, self.index.ntotal))
        
        # Map indices to document IDs
        results = []
        for idx, distance in zip(indices[0], distances[0]):
            if idx < len(self.id_mapping):
                doc_id = self.id_mapping[idx]
                results.append((doc_id, float(distance)))
        
        return results
    
    def clear(self):
        """Clear the entire vector store."""
        if self.index_file.exists():
            os.remove(self.index_file)
        if self.mapping_file.exists():
            os.remove(self.mapping_file)
        
        self.index = None
        self.id_mapping = []


# Global instance
_vector_store = VectorStore()


def add_to_vector_store(document_ids: List[int], embeddings: List[List[float]]):
    """Add documents to vector store."""
    _vector_store.add(document_ids, embeddings)


def search_vector_store(query_embedding: List[float], top_k: int = 5) -> List[Tuple[int, float]]:
    """Search vector store."""
    return _vector_store.search(query_embedding, top_k)


def clear_vector_store():
    """Clear vector store."""
    _vector_store.clear()

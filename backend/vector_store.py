from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document as LangChainDocument
from typing import List
from config import EMBEDDING_MODEL, CHROMA_PERSIST_DIR
import chromadb

class VectorStore:
    _shared_vector_store = None
    _shared_embeddings = None
    _shared_client = None
    _initialized = False

    def get_all_documents(self) -> List[LangChainDocument]:
        """Return all stored documents as LangChainDocument objects with metadata."""
        all_docs = self.vector_store.get()
        if not all_docs or not all_docs.get('documents'):
            return []
        docs = []
        for doc, meta in zip(all_docs['documents'], all_docs['metadatas']):
            docs.append(LangChainDocument(page_content=doc, metadata=meta))
        return docs
    
    def __init__(self):
        # Employ singleton pattern to maintain single database connection
        if not VectorStore._initialized:
            print(f"🔧 Initializing VectorStore with directory: {CHROMA_PERSIST_DIR}")
            
            VectorStore._shared_embeddings = HuggingFaceEmbeddings(
                model_name=EMBEDDING_MODEL,
                model_kwargs={'device': 'cpu'},
                encode_kwargs={'normalize_embeddings': True}
            )
            
            # Establish new database client pointing to designated storage location
            VectorStore._shared_client = chromadb.PersistentClient(path=CHROMA_PERSIST_DIR)
            
            # Remove previous collection solely during initial setup
            try:
                VectorStore._shared_client.delete_collection("campus_documents")
                print("✓ Deleted old collection")
            except:
                pass
            
            VectorStore._shared_vector_store = Chroma(
                persist_directory=CHROMA_PERSIST_DIR,
                embedding_function=VectorStore._shared_embeddings,
                collection_name="campus_documents",
                client=VectorStore._shared_client
            )
            
            VectorStore._initialized = True
            print(f"✓ VectorStore initialized with fresh collection")
        else:
            print(f"♻️ Reusing existing VectorStore")
        
        # Reference shared resources via instance attributes
        self.embeddings = VectorStore._shared_embeddings
        self.client = VectorStore._shared_client
        self.vector_store = VectorStore._shared_vector_store
    
    def add_documents(self, documents: List[LangChainDocument]):
        self.vector_store.add_documents(documents)
    
    def similarity_search(self, query: str, k: int = 5) -> List[LangChainDocument]:
        return self.vector_store.similarity_search(query, k=k)
    
    def get_retriever(self, k: int = 5):
        return self.vector_store.as_retriever(search_kwargs={"k": k})
    
    def close(self):
        """Properly close ChromaDB connections"""
        if VectorStore._shared_vector_store:
            try:
                # Remove collection to free locked database files
                VectorStore._shared_vector_store.delete_collection()
                VectorStore._initialized = False
                VectorStore._shared_vector_store = None
                VectorStore._shared_embeddings = None
                VectorStore._shared_client = None
            except:
                pass


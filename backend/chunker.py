from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document as LangChainDocument
from typing import List
from config import CHUNK_SIZE, CHUNK_OVERLAP

class DocumentChunker:
    def __init__(self):
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=CHUNK_SIZE,
            chunk_overlap=CHUNK_OVERLAP,
            length_function=len,
            separators=["\n\n", "\n", ". ", " ", ""]
        )
    
    def chunk_document(self, text: str, file_name: str) -> List[LangChainDocument]:
        chunks = self.text_splitter.split_text(text)
        
        documents = []
        for idx, chunk in enumerate(chunks):
            doc = LangChainDocument(
                page_content=chunk,
                metadata={
                    "file_name": file_name,
                    "chunk_index": idx,
                    "total_chunks": len(chunks)
                }
            )
            documents.append(doc)
        
        return documents

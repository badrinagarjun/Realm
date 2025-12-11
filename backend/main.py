from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
import shutil
from extractors import DocumentExtractor
from chunker import DocumentChunker
from vector_store import VectorStore
from rag_pipeline import RAGPipeline
from config import UPLOAD_DIR

app = FastAPI(title="REALM (Retrieval Engine for Learning Models)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Components are instantiated only when needed, not at module load time
vector_store = None
chunker = None
rag_pipeline = None

def get_vector_store():
    global vector_store
    if vector_store is None:
        vector_store = VectorStore()
    return vector_store

def get_chunker():
    global chunker
    if chunker is None:
        chunker = DocumentChunker()
    return chunker

def get_rag_pipeline():
    global rag_pipeline
    if rag_pipeline is None:
        rag_pipeline = RAGPipeline()
    return rag_pipeline

class QuestionRequest(BaseModel):
    question: str
    language: Optional[str] = "English"
    selected_files: Optional[List[str]] = None
    response_mode: Optional[str] = "detailed"

class SummaryRequest(BaseModel):
    file_name: Optional[str] = None
    language: Optional[str] = "English"
    selected_files: Optional[List[str]] = None
    response_mode: Optional[str] = "detailed"

class QuizRequest(BaseModel):
    num_mcq: int = 5
    num_short: int = 3
    file_name: Optional[str] = None
    language: Optional[str] = "English"
    selected_files: Optional[List[str]] = None

@app.get("/")
async def root():
    return {"message": "REALM (Retrieval Engine for Learning Models) API"}

@app.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    from config import MAX_UPLOAD_FILES
    
    # Count how many files are already stored
    existing_files = len([f for f in os.listdir(UPLOAD_DIR) if os.path.isfile(os.path.join(UPLOAD_DIR, f))]) if os.path.exists(UPLOAD_DIR) else 0
    
    if existing_files + len(files) > MAX_UPLOAD_FILES:
        raise HTTPException(
            status_code=400, 
            detail=f"Upload limit exceeded. Maximum {MAX_UPLOAD_FILES} files allowed. You currently have {existing_files} files. Please delete some files before uploading more."
        )
    
    uploaded_files = []
    vs = get_vector_store()
    ch = get_chunker()
    
    for file in files:
        if not file.filename:
            continue
        
        ext = os.path.splitext(file.filename)[1].lower()
        if ext not in ['.pdf', '.pptx', '.txt']:
            raise HTTPException(status_code=400, detail=f"Unsupported file type: {ext}")
        
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        try:
            text = DocumentExtractor.extract_text(file_path)
            
            if not text.strip():
                raise HTTPException(status_code=400, detail=f"No text extracted from {file.filename}")
            
            documents = ch.chunk_document(text, file.filename)
            
            vs.add_documents(documents)
            
            uploaded_files.append({
                "filename": file.filename,
                "chunks": len(documents),
                "status": "success"
            })
        
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error processing {file.filename}: {str(e)}")
    
    return {
        "message": "Files uploaded and processed successfully",
        "files": uploaded_files
    }

@app.delete("/remove/{filename}")
async def remove_file(filename: str):
    """Delete specified file and reconstruct the vector database"""
    try:
        global vector_store, rag_pipeline
        
        # Safely terminate database connection prior to removal
        if vector_store:
            try:
                vector_store.close()
            except:
                pass
        
        # Release object references to enable memory cleanup
        vector_store = None
        rag_pipeline = None
        
        # Trigger immediate memory reclamation
        import gc
        gc.collect()
        
        # Brief pause to allow OS to release file locks
        import time
        time.sleep(1.0)
        
        # Remove the target file from storage
        file_path = os.path.join(UPLOAD_DIR, filename)
        if os.path.exists(file_path):
            os.remove(file_path)
        else:
            raise HTTPException(status_code=404, detail=f"File {filename} not found")
        
        # Erase and reconstruct database using files that remain
        from config import CHROMA_PERSIST_DIR
        import glob
        
        # Purge all existing database directory structures
        for db_dir in glob.glob("vector_db_*") + glob.glob("./vector_db_*"):
            try:
                if os.path.exists(db_dir):
                    shutil.rmtree(db_dir)
                    print(f"✓ Deleted database: {db_dir}")
            except Exception as e:
                print(f"Warning: Could not remove {db_dir}: {e}")
        
        try:
            if os.path.exists(CHROMA_PERSIST_DIR):
                shutil.rmtree(CHROMA_PERSIST_DIR)
        except Exception as e:
            print(f"Warning: Could not remove {CHROMA_PERSIST_DIR}: {e}")
        
        try:
            if os.path.exists("./chroma_db"):
                shutil.rmtree("./chroma_db")
        except Exception as e:
            print(f"Warning: Could not remove ./chroma_db: {e}")
        
        # Extract and index documents that still exist
        remaining_files = [f for f in os.listdir(UPLOAD_DIR) if os.path.isfile(os.path.join(UPLOAD_DIR, f))]
        
        if remaining_files:
            vs = get_vector_store()
            ch = get_chunker()
            for remaining_file in remaining_files:
                remaining_path = os.path.join(UPLOAD_DIR, remaining_file)
                text = DocumentExtractor.extract_text(remaining_path)
                documents = ch.chunk_document(text, remaining_file)
                vs.add_documents(documents)
        
        return {"message": f"File {filename} removed successfully", "remaining_files": len(remaining_files)}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error removing file: {str(e)}")

@app.post("/clear")
async def clear_documents():
    """Erase all user-uploaded files and associated vector database"""
    try:
        global vector_store, rag_pipeline
        
        # Terminate database connection before removing files
        if vector_store:
            try:
                vector_store.close()
            except:
                pass
        
        # Delete all files from upload directory
        if os.path.exists(UPLOAD_DIR):
            for file in os.listdir(UPLOAD_DIR):
                file_path = os.path.join(UPLOAD_DIR, file)
                if os.path.isfile(file_path):
                    os.remove(file_path)
        
        # Remove every database directory including legacy versions
        import glob
        from config import CHROMA_PERSIST_DIR
        
        db_patterns = ["./chroma_db", "./vector_db_*", "vector_db_*"]
        for pattern in db_patterns:
            for db_dir in glob.glob(pattern):
                if os.path.exists(db_dir):
                    try:
                        shutil.rmtree(db_dir)
                        print(f"✓ Deleted old database: {db_dir}")
                    except Exception as e:
                        print(f"⚠ Could not delete {db_dir}: {e}")
        
        # Reset all components to initial state
        vector_store = None
        rag_pipeline = None
        
        return {"message": "All documents cleared successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error clearing documents: {str(e)}")

@app.post("/query")
async def query_documents(request: QuestionRequest):
    try:
        print(f"📝 Query request - Question: {request.question[:50]}... Language: {request.language}, Response mode: {request.response_mode}, Selected files: {request.selected_files}")
        rp = get_rag_pipeline()
        result = rp.answer_question(request.question, language=request.language, selected_files=request.selected_files, response_mode=request.response_mode)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing query: {str(e)}")

@app.post("/summarize")
async def summarize_documents(request: SummaryRequest):
    try:
        rp = get_rag_pipeline()
        summary = rp.generate_summary(request.file_name, language=request.language, selected_files=request.selected_files, response_mode=request.response_mode)
        return {"summary": summary}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating summary: {str(e)}")

@app.post("/quiz")
async def generate_quiz(request: QuizRequest):
    try:
        print(f"🎯 Quiz request - MCQs: {request.num_mcq}, Language: {request.language}, Selected files: {request.selected_files}")
        rp = get_rag_pipeline()
        quiz = rp.generate_quiz(
            num_mcq=request.num_mcq,
            num_short=request.num_short,
            file_name=request.file_name,
            language=request.language,
            selected_files=request.selected_files
        )
        return {"quiz": quiz}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating quiz: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)

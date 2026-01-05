# REALM - Feature Implementation Documentation

## Table of Contents
- [Quick Overview (Concise)](#quick-overview-concise)
- [In-Depth Implementation](#in-depth-implementation)
  - [Architecture Overview](#architecture-overview)
  - [Core Components](#core-components)
  - [Feature Implementations](#feature-implementations)
  - [Advanced Features](#advanced-features)

---

## Quick Overview (Concise)

### Core Technology Stack
- **Backend**: FastAPI (Python) with lazy component initialization
- **Document Processing**: pdfplumber, python-pptx for text extraction
- **RAG Pipeline**: LangChain for document chunking and retrieval
- **Embeddings**: HuggingFace sentence-transformers (all-MiniLM-L6-v2)
- **Vector DB**: ChromaDB with persistent storage
- **LLM**: Groq API with automatic fallback mechanism
- **External Knowledge**: Wikipedia API integration

### Key Features Implemented

1. **Multi-Format Document Upload**: PDF, PPTX, TXT with automatic text extraction
2. **Intelligent Q&A**: RAG-based question answering with source citations
3. **Smart Summarization**: Document-specific or multi-document summaries
4. **Quiz Generation**: MCQ and short-answer questions from documents
5. **Chat-Based Quiz**: Natural language quiz generation ("quiz me on...")
6. **Wikipedia Fallback**: External knowledge when documents lack information
7. **Multi-Language Support**: Responses in user-selected language
8. **File Management**: Upload limit (5 files), individual file deletion, clear all
9. **Response Modes**: Brief vs. detailed answers
10. **File Selection**: Choose specific documents for queries

### Implementation Highlights

- **Lazy Loading**: Components initialized on first use, not at startup
- **Singleton Pattern**: Single vector store connection across requests
- **Automatic LLM Fallback**: 4 model tiers (llama-3.3-70b → llama-3.1-8b → llama-4-scout → qwen3-32b)
- **Intelligent Chunking**: 1000 chars with 200 char overlap, smart separators
- **Interleaved Content**: Quiz questions balanced across multiple files
- **Relevance Checking**: Wikipedia fallback when documents don't contain answer
- **Greeting Detection**: Direct responses to casual greetings without RAG
- **Smart Context Sizing**: Dynamic context limits based on number of sources

---

## In-Depth Implementation

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │FileUpload│  │   Chat   │  │ Summary  │  │   Quiz   │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
└───────┼─────────────┼─────────────┼─────────────┼──────────┘
        │             │             │             │
        └─────────────┴─────────────┴─────────────┘
                      │ HTTP/JSON
        ┌─────────────┴─────────────┐
        │      FastAPI Backend      │
        │  (Lazy Component Init)    │
        └─────────────┬─────────────┘
                      │
        ┌─────────────┴─────────────┐
        │                           │
   ┌────▼────┐              ┌──────▼──────┐
   │  RAG    │              │   Vector    │
   │Pipeline │◄─────────────┤    Store    │
   └────┬────┘              └──────┬──────┘
        │                          │
   ┌────▼────┐              ┌──────▼──────┐
   │  LLM    │              │  ChromaDB   │
   │ Client  │              │ (Persistent)│
   └────┬────┘              └─────────────┘
        │
   ┌────▼────────────┐
   │  Groq API       │
   │  (4-tier        │
   │   fallback)     │
   └─────────────────┘
```

### Core Components

#### 1. Configuration Management (`config.py`)

**Purpose**: Centralized configuration with intelligent database cleanup

**Key Features**:
```python
# Unique database per session using timestamp
DB_TIMESTAMP = datetime.now().strftime("%Y%m%d_%H%M%S")
CHROMA_PERSIST_DIR = f"./vector_db_{DB_TIMESTAMP}"

# Automatic cleanup of old databases on startup
for old_db in glob.glob("./vector_db_*"):
    shutil.rmtree(old_db)

# Upload directory cleanup on initialization
# Ensures fresh state for each server restart
```

**Configuration Parameters**:
- `CHUNK_SIZE`: 1000 characters
- `CHUNK_OVERLAP`: 200 characters (20% overlap for context preservation)
- `TOP_K_RESULTS`: 10 documents retrieved per query
- `MAX_UPLOAD_FILES`: 5 file limit
- `EMBEDDING_MODEL`: sentence-transformers/all-MiniLM-L6-v2
- `GROQ_MODEL`: llama-3.3-70b-versatile (primary)

#### 2. Document Extraction (`extractors.py`)

**Purpose**: Unified interface for extracting text from multiple formats

**Implementation**:
```python
class DocumentExtractor:
    @staticmethod
    def extract_text(file_path: str) -> str:
        ext = os.path.splitext(file_path)[1].lower()
        
        if ext == '.pdf':
            return DocumentExtractor.extract_pdf(file_path)
        elif ext == '.pptx':
            return DocumentExtractor.extract_pptx(file_path)
        elif ext == '.txt':
            return DocumentExtractor.extract_txt(file_path)
```

**PDF Extraction**:
- Uses `pdfplumber` library
- Extracts text page by page
- Preserves text structure and formatting

**PPTX Extraction**:
- Uses `python-pptx` library
- Iterates through slides and shapes
- Extracts text from text boxes, titles, and content

**TXT Extraction**:
- Simple UTF-8 file reading
- Handles plain text documents

#### 3. Document Chunking (`chunker.py`)

**Purpose**: Split documents into semantic chunks for vector storage

**Implementation Strategy**:
```python
text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200,
    length_function=len,
    separators=["\n\n", "\n", ". ", " ", ""]
)
```

**Chunking Logic**:
1. **Hierarchical Splitting**: Tries to split at paragraph boundaries first (`\n\n`), then sentences (`.`), then words
2. **Context Preservation**: 200-char overlap ensures context continuity
3. **Metadata Tracking**: Each chunk tracks file name, chunk index, and total chunks

**Metadata Structure**:
```python
{
    "file_name": "document.pdf",
    "chunk_index": 5,
    "total_chunks": 42
}
```

#### 4. Vector Store (`vector_store.py`)

**Purpose**: Persistent vector database using ChromaDB with singleton pattern

**Singleton Implementation**:
```python
class VectorStore:
    _shared_vector_store = None
    _shared_embeddings = None
    _shared_client = None
    _initialized = False
```

**Key Benefits**:
- Single database connection across all requests
- Prevents multiple initialization overhead
- Memory efficient
- Thread-safe for concurrent requests

**Embedding Strategy**:
- Model: `sentence-transformers/all-MiniLM-L6-v2`
- CPU-based inference (no GPU required)
- Normalized embeddings for cosine similarity
- 384-dimensional vectors

**Document Operations**:
```python
def add_documents(documents: List[LangChainDocument]):
    # Adds documents with automatic embedding generation
    self.vector_store.add_documents(documents)

def similarity_search(query: str, k: int = 5):
    # Semantic search returning top-k most relevant chunks
    return self.vector_store.similarity_search(query, k=k)

def get_all_documents():
    # Retrieves all stored documents with metadata
    return [LangChainDocument(page_content=doc, metadata=meta) 
            for doc, meta in zip(all_docs['documents'], 
                                all_docs['metadatas'])]
```

#### 5. LLM Client (`llm_client.py`)

**Purpose**: Groq API integration with intelligent fallback mechanism

**Multi-Tier Fallback Strategy**:
```python
self.models = [
    "llama-3.3-70b-versatile",    # Tier 1: 100K daily tokens
    "llama-3.1-8b-instant",        # Tier 2: 500K daily tokens
    "meta-llama/llama-4-scout-17b-16e-instruct",  # Tier 3: 500K daily
    "qwen/qwen3-32b"               # Tier 4: 500K daily tokens
]
```

**Automatic Fallback Implementation**:
```python
def generate(self, prompt: str, max_tokens: int = 2000) -> str:
    for attempt in range(len(self.models)):
        try:
            # Attempt generation with current model
            response = self.client.chat.completions.create(...)
            return response.choices[0].message.content
        except Exception as e:
            # Detect rate limit errors
            if "rate_limit" in str(e).lower() or "429" in str(e):
                # Switch to next model
                self.current_model_index += 1
                self.model = self.models[self.current_model_index]
                continue
            else:
                raise e
```

**Benefits**:
- Automatic failover during rate limits
- No manual intervention required
- Continuous service availability
- Transparent to end users

#### 6. External Sources (`external_sources.py`)

**Purpose**: Wikipedia integration for external knowledge

**Wikipedia Search**:
```python
def search_wikipedia(query: str, limit: int = 3) -> Dict:
    params = {
        "action": "query",
        "format": "json",
        "list": "search",
        "srsearch": query,
        "srlimit": limit
    }
    # Returns: [{"title": "...", "snippet": "..."}]
```

**Content Retrieval**:
```python
def get_wikipedia_content(title: str) -> str:
    params = {
        "action": "query",
        "prop": "extracts",
        "explaintext": True
    }
    # Returns first 2000 chars of article
```

**Integration in RAG Pipeline**:
- Triggered when documents lack relevant information
- Relevance check determines need for external lookup
- Seamless fallback to Wikipedia
- Clear source attribution in responses

### Feature Implementations

#### Feature 1: Document Upload and Processing

**Endpoint**: `POST /upload`

**Implementation Flow**:
```
1. File Upload
   ↓
2. Validation (file type, count limit)
   ↓
3. Text Extraction (PDF/PPTX/TXT)
   ↓
4. Document Chunking (1000 chars, 200 overlap)
   ↓
5. Embedding Generation (sentence-transformers)
   ↓
6. Vector Database Storage (ChromaDB)
```

**Key Code**:
```python
@app.post("/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    # Check file limit
    existing_files = len([f for f in os.listdir(UPLOAD_DIR) 
                          if os.path.isfile(os.path.join(UPLOAD_DIR, f))])
    
    if existing_files + len(files) > MAX_UPLOAD_FILES:
        raise HTTPException(status_code=400, 
                          detail=f"Maximum {MAX_UPLOAD_FILES} files allowed")
    
    # Process each file
    for file in files:
        # Extract text
        text = DocumentExtractor.extract_text(file_path)
        
        # Chunk document
        documents = chunker.chunk_document(text, file.filename)
        
        # Store in vector database
        vector_store.add_documents(documents)
```

**Error Handling**:
- Unsupported file type rejection
- Empty document detection
- Processing error recovery
- File count limit enforcement

#### Feature 2: RAG-Based Question Answering

**Endpoint**: `POST /query`

**Implementation Flow**:
```
1. User Question
   ↓
2. Greeting Detection (short-circuit for "hi", "hello")
   ↓
3. Quiz Request Detection ("quiz me", "test me")
   ↓
4. File Selection Validation
   ↓
5. Vector Similarity Search (top-10 chunks)
   ↓
6. File Filtering (selected files only)
   ↓
7. Context Assembly (with source attribution)
   ↓
8. Relevance Check (for short queries)
   ↓
9. Wikipedia Fallback (if irrelevant)
   ↓
10. LLM Prompt Construction
   ↓
11. Response Generation (with citations)
   ↓
12. Follow-up Suggestions
```

**Greeting Detection**:
```python
greetings = ['hi', 'hello', 'hey', 'greetings', ...]
question_lower = question.lower().strip()

if question_lower in greetings or \
   (len(question.split()) <= 3 and 
    any(question_lower.startswith(g) for g in greetings)):
    return {
        "answer": "Hello! 👋 I'm your study assistant...",
        "sources": []
    }
```

**Context Assembly with Source Attribution**:
```python
context = "\n\n".join([
    f"[From {doc.metadata.get('file_name', 'unknown')}]:\n{doc.page_content}"
    for doc in retrieved_docs
])
```

**Dynamic Context Sizing**:
```python
# Adjust max context based on number of selected files
max_context = 30000 if len(selected_files) == 1 else \
              min(15000 * len(selected_files), 80000)
```

**Relevance Checking for Short Queries**:
```python
if len(question.split()) <= 2:  # One or two word questions
    relevance_check = f"""Can you provide ANY relevant information 
                         about: "{question}"?
                         Context: {context[:2000]}
                         Respond ONLY 'YES' or 'NO'."""
    
    relevance_response = self.llm_client.generate(relevance_check, 
                                                  max_tokens=10)
    is_relevant = 'YES' in relevance_response.upper()
```

**Wikipedia Fallback**:
```python
if not is_relevant:
    wiki_results = search_wikipedia(question, limit=1)
    if wiki_results["results"]:
        wiki_content = get_wikipedia_content(top_result["title"])
        # Generate answer from Wikipedia content
        return {
            "answer": wiki_answer,
            "sources": [f"Wikipedia: {top_result['title']}"],
            "from_external": True
        }
```

**Follow-up Suggestions**:
```python
suggestion_prompt = f"""Based on the document content, 
                       suggest 3 relevant follow-up questions...
                       Return ONLY 3 questions as numbered list."""

suggestions_text = self.llm_client.generate(suggestion_prompt)
# Parse numbered list into array
```

**Response Mode Support**:
```python
if response_mode == "brief":
    mode_instruction = """IMPORTANT: Provide BRIEF, CONCISE answer. 
                         Keep it SHORT - 2-3 sentences maximum."""
else:
    mode_instruction = """Provide DETAILED, COMPREHENSIVE answer 
                         with examples and thorough explanations."""

prompt = RAG_ANSWER_PROMPT.format(...) + mode_instruction
```

#### Feature 3: Document Summarization

**Endpoint**: `POST /summarize`

**Implementation Flow**:
```
1. Summary Request (optional file_name filter)
   ↓
2. File Selection Validation
   ↓
3. Document Retrieval
   ├─→ Single file: Get all chunks for that file
   └─→ Multiple files: Get chunks from selected files
   ↓
4. Content Organization by File
   ↓
5. Proportional Sampling (15K-30K chars per file)
   ↓
6. Content Assembly with File Attribution
   ↓
7. LLM Summarization (up to 80K chars)
   ↓
8. Formatted Summary Response
```

**Multi-File Content Assembly**:
```python
files_content = {}
for doc, meta in zip(all_docs['documents'], all_docs['metadatas']):
    file_name_key = meta.get('file_name', 'unknown')
    
    # Filter by selected files
    if selected_files and file_name_key not in selected_files:
        continue
    
    if file_name_key not in files_content:
        files_content[file_name_key] = []
    files_content[file_name_key].append(doc)
```

**Proportional Content Sampling**:
```python
# Allocate character budget based on number of files
chars_per_file = 30000 if len(files_content) == 1 else 15000

content_parts = []
for fname, docs in files_content.items():
    file_content = "\n".join(docs)
    sample = file_content[:chars_per_file]
    content_parts.append(f"[From {fname}]:\n{sample}")

content = "\n\n---\n\n".join(content_parts)
```

**Summary Generation**:
```python
if response_mode == "brief":
    mode_instruction = """IMPORTANT: Provide BRIEF summary. 
                         Keep it CONCISE - 3-5 bullet points."""
else:
    mode_instruction = """Provide DETAILED, COMPREHENSIVE summary 
                         with thorough coverage."""

prompt = SUMMARIZATION_PROMPT.format(content=content, 
                                    language=language) + mode_instruction
summary = self.llm_client.generate(prompt, max_tokens=2000)
```

#### Feature 4: Quiz Generation

**Endpoint**: `POST /quiz`

**Implementation Flow**:
```
1. Quiz Request (num_mcq, num_short, optional file_name)
   ↓
2. File Selection Validation
   ↓
3. Document Retrieval
   ├─→ Single file: Get all chunks
   └─→ Multiple files: Interleaved retrieval
   ↓
4. Interleaving Algorithm (balanced coverage)
   ↓
5. Content Assembly (up to 40K chars)
   ↓
6. Quiz Prompt Construction
   ↓
7. LLM Quiz Generation (MCQ + Short Answer)
   ↓
8. Formatted Quiz Response
```

**Interleaved Content Retrieval**:
```python
# Organize documents by file
docs_by_file = {}
for doc in all_docs:
    fname = doc.metadata.get('file_name')
    if fname in selected_files:
        docs_by_file.setdefault(fname, []).append(doc)

# Interleave chunks across files for balanced coverage
interleaved = []
max_chunks = max(len(docs) for docs in docs_by_file.values())

for i in range(max_chunks):
    for fname in selected_files:
        file_docs = docs_by_file.get(fname, [])
        if i < len(file_docs):
            interleaved.append(file_docs[i])
```

**Benefits of Interleaving**:
- Balanced question distribution across multiple files
- Prevents bias toward first file
- Ensures comprehensive coverage
- Round-robin chunk selection

**Quiz Prompt**:
```python
prompt = QUIZ_GENERATION_PROMPT.format(
    content=quiz_context,
    num_mcq=num_mcq,
    num_short=num_short,
    language=language
)

# Generate with higher token limit for detailed explanations
quiz = self.llm_client.generate(prompt, max_tokens=2500)
```

**Quiz Format Requirements**:
```
MULTIPLE CHOICE QUESTIONS:
1. [Question text]
   A) [Option A]
   B) [Option B]
   C) [Option C]
   D) [Option D]
   Correct Answer: [A/B/C/D] [Detailed explanation]

SHORT ANSWER QUESTIONS:
1. [Question text]
   Expected Answer: [Brief answer]
```

### Advanced Features

#### Feature 5: Chat-Based Quiz Generation

**Purpose**: Allow natural language quiz requests in chat interface

**Detection Keywords**:
```python
quiz_keywords = ['quiz', 'test', 'questions', 'mcq', 
                'multiple choice', 'practice questions', 'test me']

if any(keyword in question_lower for keyword in quiz_keywords):
    # Handle as quiz request
```

**Generic vs. Specific Quiz**:
```python
# Generic: "quiz", "test me", "generate quiz"
generic_quiz = question_lower.strip() in ['quiz', 'test', 'test me']

if generic_quiz:
    # Use all documents from selected files (interleaved)
    # Full coverage quiz
else:
    # Topic-specific: "quiz me on photosynthesis"
    # Use similarity search for relevant chunks
    retrieved_docs = self.vector_store.similarity_search(question, k=8)
```

**Interleaved All-Content Retrieval**:
```python
# Get complete content from selected files
all_docs = self.vector_store.get_all_documents()
docs_by_file = {}
for doc in all_docs:
    fname = doc.metadata.get('file_name')
    if fname in selected_files:
        docs_by_file.setdefault(fname, []).append(doc)

# Alternate between files for balanced coverage
interleaved = []
max_chunks = max(len(docs) for docs in docs_by_file.values())
for i in range(max_chunks):
    for fname in selected_files:
        file_docs = docs_by_file.get(fname, [])
        if i < len(file_docs):
            interleaved.append(file_docs[i])
```

**Quiz Response in Chat**:
```python
return {
    "answer": quiz_text,  # Formatted quiz questions
    "sources": sources,   # List of source files
    "is_quiz": True      # Flag for frontend formatting
}
```

#### Feature 6: File Management

**Delete Single File** (`DELETE /remove/{filename}`):

**Implementation**:
```python
@app.delete("/remove/{filename}")
async def remove_file(filename: str):
    # 1. Close vector store connection
    if vector_store:
        vector_store.close()
    
    # 2. Clear object references
    vector_store = None
    rag_pipeline = None
    
    # 3. Garbage collection
    import gc
    gc.collect()
    time.sleep(1.0)  # Allow OS to release file locks
    
    # 4. Delete file from uploads
    os.remove(file_path)
    
    # 5. Delete all vector databases
    for db_dir in glob.glob("vector_db_*"):
        shutil.rmtree(db_dir)
    
    # 6. Rebuild from remaining files
    remaining_files = os.listdir(UPLOAD_DIR)
    if remaining_files:
        vs = get_vector_store()  # New instance
        for remaining_file in remaining_files:
            text = DocumentExtractor.extract_text(remaining_path)
            documents = chunker.chunk_document(text, remaining_file)
            vs.add_documents(documents)
```

**Clear All Documents** (`POST /clear`):

**Implementation**:
```python
@app.post("/clear")
async def clear_documents():
    # 1. Close vector store
    if vector_store:
        vector_store.close()
    
    # 2. Delete all upload files
    for file in os.listdir(UPLOAD_DIR):
        os.remove(os.path.join(UPLOAD_DIR, file))
    
    # 3. Delete all vector databases (including legacy)
    db_patterns = ["./chroma_db", "./vector_db_*", "vector_db_*"]
    for pattern in db_patterns:
        for db_dir in glob.glob(pattern):
            shutil.rmtree(db_dir)
    
    # 4. Reset components
    vector_store = None
    rag_pipeline = None
```

#### Feature 7: Multi-Language Support

**Implementation**: Language parameter passed through entire pipeline

**Prompt Templates**:
```python
RAG_ANSWER_PROMPT = """
**CRITICAL INSTRUCTION: You MUST respond ONLY in {language} language.**

Context: {context}
Question: {question}

Answer (in {language})
"""
```

**Language Propagation**:
```python
# Frontend → Backend
{
  "question": "What is photosynthesis?",
  "language": "Spanish",
  "selected_files": ["biology.pdf"]
}

# Backend → LLM
prompt = RAG_ANSWER_PROMPT.format(
    context=context,
    question=question,
    language="Spanish"  # Inserted into prompt
)
```

**Supported Languages**: Any language the LLM supports (primarily English, Spanish, French, German, Chinese, etc.)

#### Feature 8: Lazy Component Initialization

**Purpose**: Reduce startup time and memory footprint

**Implementation**:
```python
# Global variables (not instances)
vector_store = None
chunker = None
rag_pipeline = None

def get_vector_store():
    global vector_store
    if vector_store is None:
        vector_store = VectorStore()  # First use initialization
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
```

**Usage in Endpoints**:
```python
@app.post("/upload")
async def upload_files(files: List[UploadFile]):
    vs = get_vector_store()  # Lazy initialization
    ch = get_chunker()
    # ... use components
```

**Benefits**:
- Fast startup (components loaded on demand)
- Memory efficient (only load what's used)
- Better error isolation (initialization errors occur at use time)

### API Endpoints Summary

| Endpoint | Method | Purpose | Key Parameters |
|----------|--------|---------|----------------|
| `/upload` | POST | Upload and process documents | `files: List[UploadFile]` |
| `/query` | POST | Answer questions via RAG | `question, language, selected_files, response_mode` |
| `/summarize` | POST | Generate document summaries | `file_name, language, selected_files, response_mode` |
| `/quiz` | POST | Generate quiz questions | `num_mcq, num_short, file_name, language, selected_files` |
| `/remove/{filename}` | DELETE | Delete specific file | `filename` (path param) |
| `/clear` | POST | Clear all documents | None |

### Performance Optimizations

1. **Singleton Vector Store**: Single database connection, reused across requests
2. **Lazy Initialization**: Components loaded on first use
3. **Efficient Chunking**: RecursiveCharacterTextSplitter with smart separators
4. **Context Limits**: Dynamic sizing based on number of sources (15K-80K chars)
5. **Normalized Embeddings**: Faster cosine similarity computation
6. **LLM Caching**: Groq API handles response caching internally
7. **Interleaved Retrieval**: Balanced document coverage without redundancy

### Security Considerations

1. **File Type Validation**: Only PDF, PPTX, TXT allowed
2. **File Count Limit**: Maximum 5 files to prevent abuse
3. **CORS Configuration**: Currently allows all origins (should be restricted in production)
4. **API Key Security**: Loaded from environment variables
5. **Input Sanitization**: FastAPI provides automatic validation
6. **Error Handling**: Generic error messages to avoid information leakage

### Testing Strategy

**Minimal Test** (`test_minimal.py`):
```python
import requests

# Test basic connectivity
response = requests.get("http://localhost:8000/")
assert response.status_code == 200
assert "REALM" in response.json()["message"]
```

**Recommended Tests**:
- Upload validation (file types, limits)
- Query with/without selected files
- Summarization across multiple files
- Quiz generation with interleaving
- File deletion and database rebuild
- LLM fallback mechanism
- Wikipedia integration
- Multi-language responses

### Deployment Considerations

**Docker Setup** (`docker-compose.yml`):
```yaml
services:
  backend:
    build: ./backend
    environment:
      - GROQ_API_KEY=${GROQ_API_KEY}
  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
```

**Environment Variables**:
```
GROQ_API_KEY=your_api_key
HUGGINGFACE_TOKEN=optional
CHROMA_PERSIST_DIR=./chroma_db
UPLOAD_DIR=./uploads
```

### Future Enhancement Ideas

1. **User Authentication**: Multi-user support with isolated document spaces
2. **Document Versioning**: Track changes to uploaded documents
3. **Advanced Search**: Filters, date ranges, relevance scoring
4. **Export Features**: PDF quiz export, summary downloads
5. **Analytics**: Query patterns, popular topics, usage statistics
6. **Caching Layer**: Redis for frequent queries
7. **Batch Processing**: Process multiple files asynchronously
8. **Advanced Chunking**: Semantic chunking, sliding windows
9. **Fine-tuned Embeddings**: Domain-specific embedding models
10. **Custom Prompts**: User-defined prompt templates

---

## Conclusion

REALM is a comprehensive RAG-based learning platform that combines:
- **Intelligent document processing** (multi-format support, semantic chunking)
- **Advanced retrieval** (vector similarity, file filtering, relevance checking)
- **Smart generation** (Q&A, summaries, quizzes with source attribution)
- **Robust infrastructure** (lazy loading, singleton patterns, automatic fallback)
- **External knowledge integration** (Wikipedia fallback for comprehensive answers)

The implementation emphasizes **efficiency**, **reliability**, and **user experience** through careful architectural decisions and feature design.

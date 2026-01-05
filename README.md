# REALM (Retrieval Engine for Learning Models)

Intelligent academic companion designed for university learners. Submit PDF documents, PowerPoint presentations, and plain text materials to receive precise responses, content summaries, and assessment questions derived directly from your uploaded resources.

📚 **[View detailed implementation documentation](IMPLEMENTATION.md)** - Learn how features are implemented under the hood!

## Technology Stack

**Frontend**: React  
**Backend**: Python + FastAPI  
**Document Processing**: pdfplumber, python-pptx  
**AI Framework**: LangChain  
**Embeddings**: HuggingFace sentence-transformers  
**Vector DB**: Chroma  
**LLM**: Groq API  

## Prerequisites

**Option 1: Docker (Recommended)**
- Docker Desktop installed
- Groq API authentication key

**Option 2: Manual Setup**
- Python 3.9 or higher
- Node.js version 16 or newer
- Groq API authentication key
- HuggingFace access token (not mandatory)

## Quick Start with Docker (Optional)

**Requirements:**
- Docker Desktop installed ([Download here](https://www.docker.com/products/docker-desktop/))
- Groq API key

**Steps:**

1. Clone repository:
```bash
git clone https://github.com/badrinagarjun/Realm.git
cd Realm
```

2. Create environment file:
```bash
# Windows
copy .env.example backend\.env

# Linux/Mac
cp .env.example backend/.env
```

Edit `backend/.env` and add your `GROQ_API_KEY`

3. Build and launch containers:
```bash
docker-compose up --build
```

4. Access application:
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`
- API Documentation: `http://localhost:8000/docs`

5. Stop application:
```bash
# Stop containers
docker-compose down

# Stop and remove volumes (reset database)
docker-compose down -v
```

**Docker Commands:**
```bash
# Run in background
docker-compose up -d

# View logs
docker-compose logs -f

# Rebuild after code changes
docker-compose up --build

# Check container status
docker-compose ps
```

**Cloud Docker (No local installation needed):**
- Use [GitHub Codespaces](https://github.com/features/codespaces) - Docker pre-installed
- Click "Code" → "Codespaces" → "Create codespace on main"
- Run `docker-compose up` in the browser-based VS Code

## Setup Instructions (Manual)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Establish isolated Python environment:
```bash
python -m venv venv
```

3. Enable isolated environment:
```bash
# Windows PowerShell
.\venv\Scripts\Activate.ps1

# Windows CMD
.\venv\Scripts\activate.bat

# Linux/Mac
source venv/bin/activate
```

4. Add required packages:
```bash
pip install -r requirements.txt
```

5. Set up configuration parameters:
```bash
cp .env.example .env
```

Modify `.env` file to include your authentication credentials:
```
GROQ_API_KEY=your_actual_groq_api_key
HUGGINGFACE_TOKEN=your_hf_token_optional
CHROMA_PERSIST_DIR=./chroma_db
UPLOAD_DIR=./uploads
```

6. Launch server application:
```bash
python main.py
```

Server operates at `http://localhost:8000`

### Frontend Setup

1. Access frontend directory:
```bash
cd frontend
```

2. Retrieve necessary packages:
```bash
npm install
```

3. Initialize client application:
```bash
npm start
```

Client interface accessible at `http://localhost:3000`

## Usage

1. **Submit Files**: Transfer PDF, PPTX, or TXT documents via drag-and-drop interface
2. **Pose Inquiries**: Utilize Chat section to interrogate your uploaded materials
3. **Produce Summaries**: Select "Generate Summary" within Summaries section
4. **Build Assessments**: Construct multiple-choice and written-response items through Quizzes section

## API Endpoints

- `POST /upload` - Submit and analyze documents
- `POST /query` - Pose inquiries regarding uploaded materials
- `POST /summarize` - Produce content overviews
- `POST /quiz` - Construct assessment items

## Project Structure

```
Campus/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── config.py            # Configuration settings
│   ├── extractors.py        # Document text extraction
│   ├── chunker.py           # Text chunking logic
│   ├── vector_store.py      # Chroma vector database
│   ├── llm_client.py        # Groq LLM integration
│   ├── rag_pipeline.py      # RAG implementation
│   ├── prompts.py           # LLM prompts
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Environment variables
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── FileUpload.js
    │   │   ├── Chat.js
    │   │   ├── Summary.js
    │   │   └── Quiz.js
    │   ├── App.js
    │   ├── App.css
    │   ├── api.js
    │   └── index.js
    ├── public/
    │   └── index.html
    └── package.json
```

## Features

- Batch document submission through drag-and-drop interface
- Automated content extraction from PDF, PPTX, TXT formats
- Intelligent text segmentation with contextual overlap
- Embedding-driven document search
- Citation-backed question answering
- Automated content condensation
- Assessment creation (multiple-choice plus written-response)
- Durable vector database persistence
- Wikipedia integration for external knowledge
- Multi-language support for responses
- Automatic LLM fallback mechanism (4 model tiers)
- Chat-based quiz generation
- Brief vs. detailed response modes

## Documentation

For detailed implementation documentation including:
- Architecture diagrams
- Component explanations
- Feature implementation details
- Code examples
- Performance optimizations
- Testing strategies

**See [IMPLEMENTATION.md](IMPLEMENTATION.md)** for the complete technical documentation.

## Troubleshooting

**Backend Problems**:
- Confirm Groq API authentication key validity
- Validate Python interpreter version requirements
- Confirm successful package installation

**Frontend Problems**:
- Purge browser temporary data
- Validate server operation on port 8000
- Confirm Node.js version meets specifications

**Upload Problems**:
- Confirm document type matches PDF, PPTX, or TXT
- Validate file dimensions within acceptable range
- Confirm write access for upload location

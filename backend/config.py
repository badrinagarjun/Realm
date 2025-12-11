import os
from dotenv import load_dotenv
from datetime import datetime
import shutil
import glob

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
HUGGINGFACE_TOKEN = os.getenv("HUGGINGFACE_TOKEN")

# Remove any previous database directories prior to initialization
for old_db in glob.glob("./vector_db_*"):
    try:
        shutil.rmtree(old_db)
        print(f"✓ Cleaned up old database: {old_db}")
    except Exception as e:
        print(f"⚠ Could not remove {old_db}: {e}")

# Purge upload directory on server initialization to reset state
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
if os.path.exists(UPLOAD_DIR):
    try:
        shutil.rmtree(UPLOAD_DIR)
        print(f"✓ Cleaned up uploads folder")
    except Exception as e:
        print(f"⚠ Could not remove uploads: {e}")

# Establish upload directory structure
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Apply time-based naming to guarantee unique database per session, avoiding data carryover
DB_TIMESTAMP = datetime.now().strftime("%Y%m%d_%H%M%S")
CHROMA_PERSIST_DIR = f"./vector_db_{DB_TIMESTAMP}"

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200
EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
GROQ_MODEL = "llama-3.3-70b-versatile"
TOP_K_RESULTS = 10  
MAX_UPLOAD_FILES = 5  

os.makedirs(CHROMA_PERSIST_DIR, exist_ok=True)
os.makedirs(UPLOAD_DIR, exist_ok=True)

print(f"📁 Using vector database: {CHROMA_PERSIST_DIR}")

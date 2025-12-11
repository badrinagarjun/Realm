from fastapi import FastAPI
import sys

app = FastAPI()

@app.get("/")
async def root():
    print("=== ROOT CALLED ===", flush=True)
    sys.stdout.flush()
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8001)

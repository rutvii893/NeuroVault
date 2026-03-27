import os
import shutil
import traceback
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from rag import process_file, query_rag, get_categories

app = FastAPI(title="NeuroVault API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class QueryRequest(BaseModel):
    question: str
    category: Optional[str] = "All"
    mode: Optional[str] = "strict"

@app.get("/")
def read_root():
    return {"message": "Welcome to NeuroVault API"}

@app.get("/categories")
def list_folders():
    """Returns a list of all existing folders in the vault."""
    return {"folders": get_categories()}

@app.post("/upload")
async def upload_document(
    file: UploadFile = File(...), 
    category: str = Form("General")
):
    """Uploads a document to a specific folder/category."""
    cat_dir = os.path.join(UPLOAD_DIR, category)
    os.makedirs(cat_dir, exist_ok=True)
    
    file_path = os.path.join(cat_dir, file.filename)
    
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Process for RAG with category tag
        num_chunks = process_file(file_path, category=category)
        
        return {
            "filename": file.filename,
            "category": category,
            "status": "success",
            "chunks_created": num_chunks
        }
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/query")
async def ask_vault(request: QueryRequest):
    """Answers a question, optionally filtered by folder and intelligence mode."""
    try:
        response = query_rag(request.question, category=request.category, mode=request.mode)
        return response
    except Exception as e:
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)

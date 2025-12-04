from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from app.services.pdf_service import pdf_service
from app.services.vector_service import vector_service
import logging

logger = logging.getLogger(__name__)
from app.services.graph_service import graph_service
import os
import logging
import uuid
from fastapi.concurrency import run_in_threadpool

router = APIRouter()

UPLOAD_DIR = "./data/uploads"

# Configure logging
logging.basicConfig(filename='backend_error.log', level=logging.ERROR, 
                    format='%(asctime)s %(levelname)s %(name)s %(message)s')
logger = logging.getLogger(__name__)

def process_embeddings(text: str, source: str, session_id: str):
    """Helper function to run embedding generation in background"""
    try:
        with open("backend_debug.log", "a", encoding="utf-8") as f:
            f.write(f"BG TASK START: Processing embeddings for {source} in session {session_id}\n")
            
        chunks = pdf_service.create_chunks(text, source)
        
        with open("backend_debug.log", "a", encoding="utf-8") as f:
            f.write(f"BG TASK CHUNKS: Created {len(chunks)} chunks\n")
            
        vector_service.store_documents(chunks, collection_name=session_id)
        
        with open("backend_debug.log", "a", encoding="utf-8") as f:
            f.write(f"BG TASK SUCCESS: Finished processing {source}\n")
            
        print(f"Successfully indexed {len(chunks)} chunks for {source} in collection {session_id}")
    except Exception as e:
        with open("backend_debug.log", "a", encoding="utf-8") as f:
            f.write(f"BG TASK ERROR: {str(e)}\n")
        logger.error(f"Error in background embedding processing: {str(e)}", exc_info=True)

@router.post("/upload")
async def upload_pdf(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    if not file.filename.lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    # Enforce 15MB Limit (Research Papers / Notes focus)
    MAX_FILE_SIZE = 15 * 1024 * 1024 # 15MB
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)
    
    if file_size > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large. Please upload research papers or notes under 15MB.")

    try:
        # Generate a unique session ID (optional, but good practice)
        session_id = str(uuid.uuid4())
        
        # 1. Save File
        file_path = await pdf_service.save_upload(file, UPLOAD_DIR)

        # 2. Extract Text (Optimized with PyMuPDF)
        # Run in threadpool to avoid blocking event loop
        text = await run_in_threadpool(pdf_service.extract_text, file_path)

        if not text:
             raise HTTPException(status_code=400, detail="Could not extract text from PDF")

        # 3. Generate Graph (Critical Path - Do this first!)
        # We pass the FULL text (or a very large chunk) to ensure exhaustive coverage
        # Gemini Flash has a large context window, so this is feasible for most books
        graph_data = await graph_service.generate_graph(text)

        # 4. Process Embeddings in Background (Non-blocking)
        # This allows the user to see the mind map immediately while we index the book for chat
        background_tasks.add_task(process_embeddings, text, file.filename, session_id)

        return {
            "message": "PDF uploaded and processed successfully",
            "filename": file.filename,
            "session_id": session_id,
            "graph": graph_data
        }

    except Exception as e:
        logger.error(f"Error processing upload: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"An error occurred: {str(e)}")

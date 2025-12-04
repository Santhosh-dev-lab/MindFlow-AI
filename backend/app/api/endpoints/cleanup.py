from fastapi import APIRouter, HTTPException
from app.services.vector_service import vector_service
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.delete("/cleanup/{session_id}")
async def cleanup_session(session_id: str):
    """
    Deletes all vectors associated with the given session ID.
    """
    try:
        vector_service.delete_session(session_id)
        return {"message": f"Session {session_id} cleaned up successfully"}
    except Exception as e:
        logger.error(f"Error cleaning up session {session_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))

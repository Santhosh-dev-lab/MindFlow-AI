from fastapi import APIRouter
from app.api.endpoints import upload, chat

router = APIRouter()

router.include_router(upload.router, tags=["upload"])
router.include_router(chat.router, tags=["chat"])

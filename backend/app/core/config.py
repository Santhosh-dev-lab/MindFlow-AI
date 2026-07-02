from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    PROJECT_NAME: str = "MindFlow AI"
    PROJECT_VERSION: str = "0.1.0"
    ALLOWED_HOSTS: List[str] = ["http://localhost:5173", "http://localhost:3000"]
    
    # AI Configuration
    GOOGLE_API_KEY: str = ""
    
    # Vector DB Configuration
    CHROMA_PERSIST_DIRECTORY: str = "./data/chroma"
    PINECONE_API_KEY: str = ""
    PINECONE_INDEX_NAME: str = "mindflow"

    # Supabase Configuration
    SUPABASE_URL: str = ""
    SUPABASE_KEY: str = ""

    class Config:
        env_file = ".env"

settings = Settings()

import warnings
# Suppress deprecation warning for HuggingFaceEmbeddings as we need this specific version for compatibility
warnings.filterwarnings("ignore", message=".*HuggingFaceEmbeddings.*")

from typing import List
from langchain_community.vectorstores import Chroma
from langchain_core.documents import Document
from app.core.config import settings
import logging
import time
import os
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class VectorService:
    def __init__(self):
        self.embeddings = None
        self.persist_directory = settings.CHROMA_PERSIST_DIRECTORY
        self.processing_sessions = set()
        
        # Ensure persist directory exists
        if not os.path.exists(self.persist_directory):
            os.makedirs(self.persist_directory)

    def get_embeddings(self):
        """Lazy load embeddings to prevent startup timeouts"""
        if not self.embeddings:
            try:
                logger.info("Lazy loading local embedding model: all-MiniLM-L6-v2...")
                from langchain_huggingface import HuggingFaceEmbeddings
                self.embeddings = HuggingFaceEmbeddings(
                    model_name="sentence-transformers/all-MiniLM-L6-v2"
                )
                logger.info("Local embedding model loaded successfully.")
            except Exception as e:
                logger.error(f"Error lazy loading embeddings: {e}")
                raise e
        return self.embeddings

    def store_documents(self, documents: List[Document], collection_name: str):
        """
        Stores documents in Chroma using 'collection_name'.
        """
        embeddings = self.get_embeddings()
        
        if not embeddings:
            logger.error("Vector store embeddings not configured.")
            return

        self.processing_sessions.add(collection_name)
        try:
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"STORE: Starting upload of {len(documents)} docs to collection {collection_name}\n")
                
            # Create or update chroma collection
            Chroma.from_documents(
                documents=documents,
                embedding=embeddings,
                collection_name=collection_name,
                persist_directory=self.persist_directory
            )
            
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"STORE FINISHED: Upload process completed\n")
                
        except Exception as e:
             with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"STORE EXCEPTION: {str(e)}\n")
             logger.error(f"Error storing documents in Chroma: {e}")
        finally:
            if collection_name in self.processing_sessions:
                self.processing_sessions.remove(collection_name)

    def query_similar(self, query: str, collection_name: str, k: int = 3) -> List[Document]:
        embeddings = self.get_embeddings()
        
        if not embeddings:
            return [Document(page_content="Mock content: Vector DB not configured.", metadata={})]

        # Wait if the session is still processing
        wait_time = 0
        while collection_name in self.processing_sessions and wait_time < 30:
            time.sleep(1)
            wait_time += 1

        try:
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"QUERY: '{query}' in collection '{collection_name}' (Waited {wait_time}s)\n")

            vectorstore = Chroma(
                collection_name=collection_name,
                embedding_function=embeddings,
                persist_directory=self.persist_directory
            )
            
            results = vectorstore.similarity_search(query, k=k)
            
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"QUERY RESULT: Found {len(results)} docs\n")
            return results
        except Exception as e:
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"QUERY EXCEPTION: {str(e)}\n")
            logger.error(f"Error querying Chroma: {e}")
            return []

    def delete_session(self, session_id: str):
        """
        Deletes all vectors in the given collection (session_id).
        """
        try:
            embeddings = self.get_embeddings()
            if embeddings:
                vectorstore = Chroma(
                    collection_name=session_id,
                    embedding_function=embeddings,
                    persist_directory=self.persist_directory
                )
                vectorstore.delete_collection()
                logger.info(f"Deleted session collection: {session_id}")
                with open("backend_debug.log", "a", encoding="utf-8") as f:
                    f.write(f"CLEANUP: Deleted collection {session_id}\n")
        except Exception as e:
            logger.error(f"Error deleting session {session_id}: {e}")
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"CLEANUP ERROR: {str(e)}\n")

vector_service = VectorService()

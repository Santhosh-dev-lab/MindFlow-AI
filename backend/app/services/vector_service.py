import warnings
# Suppress deprecation warning for HuggingFaceEmbeddings as we need this specific version for compatibility
warnings.filterwarnings("ignore", message=".*HuggingFaceEmbeddings.*")

from typing import List
from langchain_pinecone import PineconeVectorStore
from pinecone import Pinecone
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_core.documents import Document
from app.core.config import settings
import logging
import time
from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class VectorService:
    def __init__(self):
        self.embeddings = None
        self.pc = None
        
        # Initialize Pinecone immediately (it's fast)
        try:
            if settings.PINECONE_API_KEY:
                self.pc = Pinecone(api_key=settings.PINECONE_API_KEY)
                self.index_name = settings.PINECONE_INDEX_NAME
            else:
                logger.warning("Pinecone API Key not found. Vector storage will fail.")
        except Exception as e:
            logger.error(f"Error initializing Pinecone: {e}")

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
        Stores documents in Pinecone using 'collection_name' as the NAMESPACE.
        This allows us to easily delete the entire session later.
        """
        # Ensure embeddings are loaded
        embeddings = self.get_embeddings()
        
        if not self.pc or not embeddings:
            logger.error("Vector store not configured.")
            return

        try:
            # Helper for batching
            def batch(iterable, n=1):
                l = len(iterable)
                for ndx in range(0, l, n):
                    yield iterable[ndx:min(ndx + n, l)]

            # Retry decorator for the embedding call
            @retry(
                stop=stop_after_attempt(3),
                wait=wait_exponential(multiplier=1, min=2, max=10),
                reraise=True
            )
            def upload_batch(batch_docs):
                PineconeVectorStore.from_documents(
                    documents=batch_docs,
                    embedding=embeddings,
                    index_name=self.index_name,
                    namespace=collection_name
                )

            total_docs = len(documents)
            BATCH_SIZE = 5 # Reduced batch size further for safety
            
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"STORE: Starting upload of {total_docs} docs in batches of {BATCH_SIZE}\n")

            for i, doc_batch in enumerate(batch(documents, BATCH_SIZE)):
                with open("backend_debug.log", "a", encoding="utf-8") as f:
                    f.write(f"STORE: Uploading batch {i+1}...\n")
                
                try:
                    upload_batch(doc_batch)
                    # Rate limit pause
                    time.sleep(5) # Increased sleep time
                except Exception as batch_e:
                    logger.error(f"Batch {i+1} failed after retries: {batch_e}")
                    with open("backend_debug.log", "a", encoding="utf-8") as f:
                        f.write(f"BATCH ERROR: {str(batch_e)}\n")
                    # Fallback: Don't crash the whole process, just log and continue (or switch to fake if implemented)
                    # For now, we skip this batch to allow others to proceed if possible, 
                    # but since it's likely a quota issue, subsequent batches will likely fail too.
                    # We will stop trying to upload to avoid hammering the API.
                    logger.error("Stopping upload due to persistent errors.")
                    break
            
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"STORE FINISHED: Upload process completed (check for errors)\n")
                
        except Exception as e:
             with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"STORE EXCEPTION: {str(e)}\n")
             logger.error(f"Error storing documents in Pinecone: {e}")

    def query_similar(self, query: str, collection_name: str, k: int = 3) -> List[Document]:
        # Ensure embeddings are loaded
        embeddings = self.get_embeddings()
        
        if not self.pc or not embeddings:
            return [Document(page_content="Mock content: Vector DB not configured.", metadata={})]

        try:
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"QUERY: '{query}' in namespace '{collection_name}'\n")

            # Retry decorator for query
            @retry(
                stop=stop_after_attempt(3),
                wait=wait_exponential(multiplier=1, min=2, max=10),
                reraise=True
            )
            def execute_query():
                vectorstore = PineconeVectorStore(
                    index_name=self.index_name,
                    embedding=embeddings,
                    namespace=collection_name
                )
                return vectorstore.similarity_search(query, k=k)
            
            results = execute_query()
            
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"QUERY RESULT: Found {len(results)} docs\n")
            return results
        except Exception as e:
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"QUERY EXCEPTION: {str(e)}\n")
            logger.error(f"Error querying Pinecone: {e}")
            return []

    def delete_session(self, session_id: str):
        """
        Deletes all vectors in the given namespace (session_id).
        """
        if not self.pc:
            return

        try:
            index = self.pc.Index(self.index_name)
            index.delete(delete_all=True, namespace=session_id)
            logger.info(f"Deleted session namespace: {session_id}")
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"CLEANUP: Deleted namespace {session_id}\n")
        except Exception as e:
            logger.error(f"Error deleting session {session_id}: {e}")
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"CLEANUP ERROR: {str(e)}\n")

vector_service = VectorService()

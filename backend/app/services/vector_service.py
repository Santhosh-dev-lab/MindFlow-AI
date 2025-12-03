import warnings
# Suppress deprecation warning for HuggingFaceEmbeddings as we need this specific version for compatibility
warnings.filterwarnings("ignore", message=".*HuggingFaceEmbeddings.*")

from typing import List
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.documents import Document
from app.core.config import settings

class VectorService:
    def __init__(self):
        # Use local embeddings to avoid API rate limits
        self.embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")

    def store_documents(self, documents: List[Document], collection_name: str):
        with open("backend_debug.log", "a") as f:
            f.write(f"STORE: Attempting to store {len(documents)} docs for collection {collection_name}\n")
            
        if not self.embeddings:
            with open("backend_debug.log", "a") as f:
                f.write("STORE ERROR: No embeddings configured\n")
            return

        try:
            Chroma.from_documents(
                documents=documents,
                embedding=self.embeddings,
                persist_directory=settings.CHROMA_PERSIST_DIRECTORY,
                collection_name=collection_name
            )
            with open("backend_debug.log", "a") as f:
                f.write(f"STORE SUCCESS: Stored {len(documents)} docs in {collection_name}\n")
        except Exception as e:
             with open("backend_debug.log", "a") as f:
                f.write(f"STORE EXCEPTION: {str(e)}\n")
             print(f"Error storing documents: {e}")

    def query_similar(self, query: str, collection_name: str, k: int = 3) -> List[Document]:
        with open("backend_debug.log", "a") as f:
            f.write(f"QUERY: '{query}' in collection '{collection_name}'\n")

        if not self.embeddings:
            return [Document(page_content="Mock content: API key missing.", metadata={})]

        try:
            db = Chroma(
                persist_directory=settings.CHROMA_PERSIST_DIRECTORY,
                embedding_function=self.embeddings,
                collection_name=collection_name
            )
            results = db.similarity_search(query, k=k)
            with open("backend_debug.log", "a") as f:
                f.write(f"QUERY RESULT: Found {len(results)} docs\n")
            return results
        except Exception as e:
            with open("backend_debug.log", "a") as f:
                f.write(f"QUERY EXCEPTION: {str(e)}\n")
            print(f"Error querying documents: {e}")
            return []

vector_service = VectorService()

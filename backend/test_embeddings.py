from langchain_community.embeddings import HuggingFaceEmbeddings
import time

print("Testing HuggingFace Embeddings download...")
try:
    start = time.time()
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    print(f"Success! Model loaded in {time.time() - start:.2f}s")
    
    vec = embeddings.embed_query("Hello world")
    print(f"Embedding generated. Vector length: {len(vec)}")
except Exception as e:
    print(f"FAILED: {e}")

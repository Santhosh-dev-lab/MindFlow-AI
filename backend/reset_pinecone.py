import os
from pinecone import Pinecone, ServerlessSpec
from dotenv import load_dotenv
import time

load_dotenv()

api_key = os.getenv("PINECONE_API_KEY")
index_name = os.getenv("PINECONE_INDEX_NAME")

if not api_key or not index_name:
    print("Error: PINECONE_API_KEY or PINECONE_INDEX_NAME not found in .env")
    exit(1)

pc = Pinecone(api_key=api_key)

print(f"Checking index '{index_name}'...")

if index_name in pc.list_indexes().names():
    print(f"Deleting existing index '{index_name}'...")
    pc.delete_index(index_name)
    time.sleep(5) # Wait for deletion to propagate
    print("Index deleted.")

print(f"Creating new index '{index_name}' with dimension=384 (for all-MiniLM-L6-v2)...")

try:
    pc.create_index(
        name=index_name,
        dimension=384, 
        metric="cosine",
        spec=ServerlessSpec(
            cloud="aws",
            region="us-east-1"
        )
    )
    print("Index created successfully!")
except Exception as e:
    print(f"Error creating index: {e}")

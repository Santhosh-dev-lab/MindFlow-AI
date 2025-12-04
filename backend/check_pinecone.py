from pinecone import Pinecone
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("PINECONE_API_KEY")
print(f"API Key: {api_key[:5]}...")

try:
    pc = Pinecone(api_key=api_key)
    indexes = pc.list_indexes()
    print("Indexes found:")
    for idx in indexes:
        print(f"- Name: {idx.name}, Host: {idx.host}, Status: {idx.status}")
except Exception as e:
    print(f"Error: {e}")

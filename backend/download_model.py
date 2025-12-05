import os
from langchain_huggingface import HuggingFaceEmbeddings

def download_model():
    print("Downloading embedding model for build cache...")
    # This will download the model to the default cache directory (~/.cache/huggingface)
    # So that when the app starts, it loads instantly.
    HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    print("Model downloaded successfully!")

if __name__ == "__main__":
    download_model()

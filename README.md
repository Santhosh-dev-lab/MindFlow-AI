# MindFlow AI 🧠✨

MindFlow AI is an intelligent "Mind Map Generator" that transforms complex PDFs (Research Papers, Notes) into interactive, visual knowledge graphs. It features a RAG-based chat assistant that helps you learn faster by providing deep, context-aware explanations.

![MindFlow Demo](https://via.placeholder.com/800x400?text=MindFlow+AI+Demo)

## 🚀 Why MindFlow?

Traditional PDF readers are static. MindFlow makes them **dynamic**:
1.  **Visual Learning**: Instantly see the structure of a document as a node-based graph.
2.  **Deep Understanding**: Chat with specific nodes to get focused explanations, not generic summaries.
3.  **Research Focused**: Optimized for research papers and dense technical documents.

---

## 🛠️ Tech Stack & Architecture

I chose a "Serverless & Local-First" architecture to maximize performance while keeping costs at **$0**.

### **Frontend** (The Experience)
-   **Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/) (Blazing fast build & HMR).
-   **Visualization**: [React Flow](https://reactflow.dev/) (The gold standard for node-based UIs).
-   **Styling**: [TailwindCSS](https://tailwindcss.com/) + [Framer Motion](https://www.framer.com/motion/) (For premium, fluid animations).
-   **Hosting**: **Vercel** (Global CDN, Zero-config).

### **Backend** (The Brain)
-   **API**: [FastAPI](https://fastapi.tiangolo.com/) (Python's fastest async web framework).
-   **Orchestration**: [LangChain](https://www.langchain.com/) (Manages LLM chains and retrieval).
-   **Hosting**: **Render** (Native Python support, Free tier).

### **AI & Data** (The Magic)
-   **LLM**: **Google Gemini Flash** (via API).
    -   *Why?* It has a massive context window (1M tokens) and is significantly cheaper/faster than GPT-4, making it perfect for digest-based graph generation.
-   **Embeddings**: **`all-MiniLM-L6-v2`** (HuggingFace).
    -   *Why?* We run this **locally** on the server. It's free, fast, and eliminates external API rate limits for embedding generation.
-   **Vector DB**: **Pinecone** (Serverless).
    -   *Why?* It provides a generous free tier, low latency, and requires zero maintenance compared to self-hosting Chroma/Qdrant.

---

## 📦 Deployment Guide

### Prerequisites
-   GitHub Account
-   [Render](https://render.com/) Account
-   [Vercel](https://vercel.com/) Account
-   Google AI Studio Key
-   Pinecone API Key

### 1. Backend Deployment (Render)
1.  Fork/Clone this repo.
2.  Log in to Render and click **New +** -> **Web Service**.
3.  Connect your repo and select the `backend` directory.
4.  **Build Command**: `pip install -r requirements.txt`
5.  **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6.  Add Environment Variables:
    -   `GOOGLE_API_KEY`: Your Gemini Key.
    -   `PINECONE_API_KEY`: Your Pinecone Key.
    -   `PINECONE_INDEX_NAME`: `mindflow`
7.  Deploy! Copy your backend URL (e.g., `https://mindflow-backend.onrender.com`).

### 2. Frontend Deployment (Vercel)
1.  Log in to Vercel and click **Add New** -> **Project**.
2.  Import the same repo and select the `frontend` directory.
3.  **Framework Preset**: Vite.
4.  Add Environment Variable:
    -   `VITE_API_URL`: Paste your Render Backend URL here.
5.  Deploy!

---

## 🏃‍♂️ Running Locally

1.  **Backend**:
    ```bash
    cd backend
    pip install -r requirements.txt
    uvicorn app.main:app --reload
    ```

2.  **Frontend**:
    ```bash
    cd frontend
    npm install
    npm run dev
    ```


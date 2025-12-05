# MindFlow AI 🧠✨

MindFlow AI is an intelligent "Mind Map Generator" that transforms complex PDFs (Research Papers, Notes) into interactive, visual knowledge graphs. It features a RAG-based chat assistant that helps you learn faster by providing deep, context-aware explanations.

![MindFlow Demo](https://via.placeholder.com/800x400?text=MindFlow+AI+Demo)

## 🚀 Why MindFlow?

Traditional PDF readers are static. MindFlow makes them **dynamic**:
1.  **Visual Learning**: Instantly see the structure of a document as a node-based graph.
2.  **Deep Understanding**: Chat with specific nodes to get focused explanations, not generic summaries.
3.  **Research Focused**: Optimized for research papers and dense technical documents.

---

## 🛠️ Engineering & Architecture

MindFlow is built on a **"Serverless & Local-First"** architecture designed for high performance at zero cost.

### 1. Hybrid RAG Strategy
We combine the best of local and cloud AI to eliminate bottlenecks:
*   **Embeddings (Local):** We run `sentence-transformers/all-MiniLM-L6-v2` directly on the server using `langchain-huggingface`. This eliminates external API latency and rate limits for vectorization.
*   **Inference (Cloud):** We use **Google Gemini Flash** for its massive 1M token context window, allowing us to digest entire chapters at once for graph generation.

### 2. Lazy Loading Architecture
To run effectively on serverless free tiers (like Render) which have strict boot timeouts:
*   **Deferred Initialization:** Heavy components (LLM clients, Embedding models) are NOT loaded at startup.
*   **Just-in-Time Loading:** Resources are initialized only when the first user request hits the API.
*   **Result:** Server boot time reduced from ~45s to **<500ms**, ensuring instant deployments and zero cold-start failures.

### 3. Resilient "Nuclear" Parsing
LLMs often output malformed JSON. We implemented a robust parsing engine:
*   **Regex Slicing:** Instead of relying on `json.loads` or `ast.literal_eval`, we use regex to surgically extract the `text` payload from any wrapper format.
*   **Self-Healing Graphs:** The backend automatically detects and reconnects orphan nodes to ensure a valid, traversable graph structure.

---

## 💻 Tech Stack

### **Frontend**
-   **Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/)
-   **Visualization**: [React Flow](https://reactflow.dev/)
-   **Styling**: [TailwindCSS](https://tailwindcss.com/) + [Framer Motion](https://www.framer.com/motion/)

### **Backend**
-   **API**: [FastAPI](https://fastapi.tiangolo.com/)
-   **Orchestration**: [LangChain](https://www.langchain.com/)
-   **Vector DB**: [Pinecone](https://www.pinecone.io/) (Serverless)

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1.  **Fork the Repository**
2.  **Create a Branch** (`git checkout -b feature/AmazingFeature`)
3.  **Commit your Changes** (`git commit -m 'Add some AmazingFeature'`)
4.  **Push to the Branch** (`git push origin feature/AmazingFeature`)
5.  **Open a Pull Request**

### Development Setup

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

## 📄 License
MIT

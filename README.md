# MindFlow AI 🧠

MindFlow AI is an intelligent knowledge visualization tool that converts PDF documents into interactive, hierarchical mind maps. It allows users to visually explore complex topics and chat with specific nodes to gain deeper insights.

## 🚀 Features

-   **Instant Mind Maps:** Upload any PDF to generate a structured, "World-Class" executive summary mind map.
-   **Interactive Visualization:** Expand/collapse nodes, auto-centering layout, and smooth animations.
-   **Context-Aware Chat:** Click on any node to chat with an AI assistant that has context *specific* to that section of the document.
-   **Smart Navigation:** Intuitive UI with navigation hints and error handling.

## 🛠️ Tech Stack

### Backend
-   **Framework:** FastAPI (Python)
-   **AI/LLM:** Google Gemini Flash (via LangChain)
-   **Vector DB:** ChromaDB (Local) / Pinecone (Planned)
-   **PDF Processing:** PyMuPDF (Fitz)

### Frontend
-   **Framework:** React (Vite) + TypeScript
-   **Visualization:** React Flow + Dagre (Layout)
-   **Styling:** TailwindCSS + Framer Motion
-   **Icons:** Lucide React

## 📦 Installation

### Prerequisites
-   Node.js & npm
-   Python 3.10+
-   Google Gemini API Key

### Setup

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/mindflow-ai.git
    cd mindflow-ai
    ```

2.  **Backend Setup**
    ```bash
    cd backend
    python -m venv .venv
    source .venv/bin/activate  # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env
    # Edit .env with your GOOGLE_API_KEY
    uvicorn app.main:app --reload
    ```

3.  **Frontend Setup**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

## 🤝 Contributing

Contributions are welcome! Please open an issue or submit a pull request.

## 📄 License

MIT

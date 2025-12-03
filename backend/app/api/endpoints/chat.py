from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.services.vector_service import vector_service
from app.services.graph_service import graph_service # If we need LLM for answer generation

router = APIRouter()

class ChatRequest(BaseModel):
    session_id: str
    node_label: str
    message: str

@router.post("/chat")
async def chat_with_node(request: ChatRequest):
    try:
        # 1. Retrieve Context
        # We search for the specific node label + the user message to get relevant chunks
        query = f"{request.node_label}: {request.message}"
        print(f"DEBUG: Chat Request - Session: {request.session_id}, Query: {query}")
        
        docs = vector_service.query_similar(query, collection_name=request.session_id)
        print(f"DEBUG: Found {len(docs)} documents")
        if docs:
            print(f"DEBUG: First doc preview: {docs[0].page_content[:100]}...")
        
        context_text = "\n\n".join([d.page_content for d in docs])
        
        # 2. Generate Answer
        # We can reuse the graph_service.llm or create a new method for chat
        if graph_service.llm:
            from langchain_core.messages import HumanMessage, SystemMessage
            
            messages = [
                SystemMessage(content=f"You are a helpful assistant. Answer the user's question based ONLY on the following context:\n\n{context_text}"),
                HumanMessage(content=request.message)
            ]
            response = await graph_service.llm.ainvoke(messages)
            if isinstance(response.content, list):
                answer = "".join([str(item) for item in response.content])
            else:
                answer = str(response.content)
        else:
            answer = "LLM not configured. Mock answer based on context: " + context_text[:100] + "..."

        return {
            "response": answer,
            "context_used": [d.page_content[:50] + "..." for d in docs]
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

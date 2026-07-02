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
        # 1. Retrieve Context (Deep Search)
        # We search for the specific node label + the user message to get relevant chunks
        # QUERY EXPANSION: Add keywords to find *content* not just headers
        query = f"{request.node_label} {request.message} explanation definition details theory mechanism"
        print(f"DEBUG: Chat Request - Session: {request.session_id}, Query: {query}")
        
        # Fetch MORE chunks (k=100) so we can filter out the bad ones (ToC, Index)
        docs = vector_service.query_similar(query, collection_name=request.session_id, k=100)
        print(f"DEBUG: Found {len(docs)} raw documents")
        
        # Check if we found ANYTHING. If not, the session might be invalid/expired.
        if not docs or (len(docs) == 1 and "Vector DB not configured" in docs[0].page_content):
            return {
                "response": "**Session Expired or Not Found.**\n\nI cannot find the book content in my memory. This usually happens if the server was restarted or the session timed out.\n\n**Please Refresh the Page and Re-upload the PDF** to start a fresh session.",
                "context_used": []
            }
        
        # Smart Filter: Remove Table of Contents and Index chunks
        def is_useful_content(text: str) -> bool:
            text_lower = text.lower()
            # 1. Reject if explicitly "Table of Contents" or "Index"
            if "table of contents" in text_lower[:100] or "index" in text_lower[:50]:
                return False
            # 2. Reject if it has many dot leaders (e.g. "Chapter 1 ...... 5")
            import re
            if len(re.findall(r'\.{4,}\s*\d+', text)) > 3:
                return False
            # 3. Reject short chunks (likely just headers or artifacts)
            if len(text) < 100:
                return False
            return True

        filtered_docs = [d for d in docs if is_useful_content(d.page_content)]
        
        # Log what we found for debugging
        with open("backend_debug.log", "a", encoding="utf-8") as f:
            f.write(f"\n--- CHAT DEBUG: {request.node_label} ---\n")
            f.write(f"Raw Docs: {len(docs)}, Filtered: {len(filtered_docs)}\n")
            for i, d in enumerate(filtered_docs[:5]):
                f.write(f"Doc {i}: {d.page_content[:100].replace(chr(10), ' ')}...\n")

        # Fallback: If we filtered everything (rare), keep the top 5 original docs
        if not filtered_docs:
            print("DEBUG: All docs filtered as ToC! Reverting to top 5 raw docs.")
            filtered_docs = docs[:5]
        else:
            print(f"DEBUG: Filtered down to {len(filtered_docs)} useful content chunks")
            # Keep top 10 most relevant AFTER filtering (increased from 5)
            filtered_docs = filtered_docs[:10]

        context_text = "\n\n".join([d.page_content for d in filtered_docs])
        
        # 2. Generate Answer (Teacher Persona)
        if graph_service.llm:
            from langchain_core.messages import HumanMessage, SystemMessage
            
            messages = [
                SystemMessage(content=f"""You are an expert Professor and Tutor.
                The user is asking about a specific topic from a textbook.
                
                YOUR GOAL:
                Provide a **comprehensive, deep-dive explanation** of the topic based on the provided context.
                
                RULES:
                1. **Ignore Irrelevant Text:** If the context contains Table of Contents lines, Index entries, or unrelated headers, IGNORE them completely.
                2. **Focus on Definitions & Mechanics:** Explain WHAT the concept is, HOW it works, and WHY it matters.
                3. **Use Examples:** If the text provides examples, include them.
                4. **Structure:** 
                   - Use bullet points for lists.
                   - **Use Markdown Tables** for comparisons (e.g., "A vs B") or structured data.
                   - Use short paragraphs for readability.
                5. **Honesty:** If the provided context does NOT contain the explanation (only mentions the topic name), say: "I found this topic in the Table of Contents, but I need to read the specific chapter to explain it. Please try uploading the specific chapter pages."
                
                Context from Textbook:
                {context_text}"""),
                HumanMessage(content=f"Explain this topic: {request.node_label}. User Question: {request.message}")
            ]
            response = await graph_service.llm.ainvoke(messages)
            # Handle various response formats (String, List, or Dict/JSON string)
            raw_content = response.content
            
            # Log the raw response for debugging
            with open("backend_debug.log", "a", encoding="utf-8") as f:
                f.write(f"CHAT LLM RESPONSE: {raw_content}\n")

            answer = ""
            if isinstance(raw_content, str):
                clean_content = raw_content.strip()
                
                # ULTIMATE ROBUST PARSER
                # We want to find the content associated with the 'text' key, 
                # regardless of how the dictionary is formatted or if it's valid JSON.
                
                # 1. Find the start of the text content
                # Look for 'text': ' OR "text": " OR 'text': " OR "text": '
                # We use a regex to find the starting position of the VALUE
                import re
                start_match = re.search(r"['\"]text['\"]\s*:\s*(['\"])", clean_content)
                
                if start_match:
                    quote_char = start_match.group(1) # The quote used to start the string (' or ")
                    start_index = start_match.end()
                    
                    # 2. Find the end of the text content
                    # We look for the LAST occurrence of the quote_char followed by a comma or closing brace
                    # BUT we must be careful about escaped quotes inside the text.
                    # Since we can't easily regex for "unescaped quote", we'll use a simpler heuristic:
                    # The text likely ends before the 'extras' field or at the very end of the string.
                    
                    remaining = clean_content[start_index:]
                    
                    # Check for 'extras' field which usually follows
                    extras_marker = f"{quote_char}, 'extras':"
                    extras_marker_2 = f'{quote_char}, "extras":'
                    
                    if extras_marker in remaining:
                        extracted = remaining.split(extras_marker)[0]
                    elif extras_marker_2 in remaining:
                        extracted = remaining.split(extras_marker_2)[0]
                    else:
                        # If no extras, look for the last quote_char + closing brace
                        # We assume the text goes until the end of the structure
                        # We strip from the right side until we hit the quote_char
                        extracted = remaining.rstrip("}").rstrip()
                        if extracted.endswith(quote_char):
                            extracted = extracted[:-1]
                            
                    answer = extracted
                    # Unescape common escapes
                    answer = answer.replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"')
                else:
                    # If we can't find the 'text' key, assume the whole string is the answer
                    # (unless it looks like a dict wrapper that we missed)
                    if clean_content.startswith("{") and clean_content.endswith("}"):
                         # Try AST one last time just in case
                        try:
                            import ast
                            parsed = ast.literal_eval(clean_content)
                            if isinstance(parsed, dict) and "text" in parsed:
                                answer = parsed["text"]
                            else:
                                answer = clean_content
                        except:
                            answer = clean_content
                    else:
                        answer = clean_content

            elif isinstance(raw_content, list):
                parts = []
                for item in raw_content:
                    if isinstance(item, dict) and "text" in item:
                        parts.append(item["text"])
                    elif isinstance(item, str):
                        parts.append(item)
                    else:
                        parts.append(str(item))
                answer = "".join(parts)
            elif isinstance(raw_content, dict):
                answer = raw_content.get("text", str(raw_content))
            else:
                answer = str(raw_content)
            
            # Final cleanup of any lingering string representation artifacts
            if answer.startswith("('") and answer.endswith("')"):
                 answer = answer[2:-2]
        else:
            answer = "LLM not configured. Mock answer based on context: " + context_text[:100] + "..."

        return {
            "response": answer,
            "context_used": [d.page_content[:50] + "..." for d in filtered_docs]
        }
        
    except Exception as e:
        import traceback
        error_msg = f"Chat Error: {str(e)}\n{traceback.format_exc()}"
        print(error_msg)
        with open("backend_debug.log", "a", encoding="utf-8") as f:
            f.write(error_msg + "\n")
        raise HTTPException(status_code=500, detail=str(e))

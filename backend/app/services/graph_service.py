import os
import json
import logging

from tenacity import retry, stop_after_attempt, wait_exponential, retry_if_exception_type
from google.api_core.exceptions import ResourceExhausted
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.output_parsers import JsonOutputParser
from langchain_core.prompts import PromptTemplate

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class GraphService:
    def __init__(self):
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-flash-latest",
            temperature=0.2,
            max_output_tokens=8192,
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )
        self.parser = JsonOutputParser()
        
        self.prompt = PromptTemplate(
            template="""
            You are an expert knowledge graph generator.
            Your task is to extract a comprehensive concept map from the provided text.
            
            **Context:**
            The input text is a **DIGEST** of a large book. It contains:
            1. The Table of Contents & Introduction (Head)
            2. Sampled excerpts from the middle chapters
            3. The Index & Conclusion (Tail)
            
            **Goal:**
            Create a "World-Class" Executive Summary Mind Map.
            It must be a **structural blueprint** of the book's knowledge.
            
            **Rules:**
            1. **Single Root:** The Book Title is the Root.
            2. **Structural Pillars (Level 1):** Identify the 5-8 MAJOR Parts/Chapters. These are your "Main Concepts".
            3. **Key Insights (Level 2):** For each Pillar, identify 5-8 critical insights, theories, or arguments.
            4. **No Fluff:** Exclude minor examples, anecdotes, or trivia. Focus on the "Big Ideas".
            5. **Strict Hierarchy:** Root -> Pillars -> Insights.
            6. **Connectivity:** Every node MUST be connected. No orphans.
            7. **Meaningful Edges:** Use strong verbs: "argues", "proves", "consists of", "leads to".
            
            **Output Format:**
            Return ONLY a valid JSON object with 'nodes' and 'edges' arrays. Do not include markdown formatting like ```json.
            - Nodes: {{"id": "unique_id", "label": "Concise Label", "type": "root" | "main" | "sub"}}
            - Edges: {{"source": "id_of_parent", "target": "id_of_child", "label": "verb"}}
            
            **Input Text (Digest):**
            {text}
            """,
            input_variables=["text"],
        )
        # Use a raw chain to get string output first, then parse manually for robustness
        self.chain = self.prompt | self.llm 

    def _parse_json_safely(self, text: str) -> dict:
        """
        Robustly parses JSON from LLM output, handling markdown code blocks and extra text.
        Also handles cases where the output is a stringified Python dictionary.
        """
        text = text.strip()
        
        # 0. Handle Stringified Python Dict (fallback if extraction failed earlier)
        if text.startswith("{") and "'type': 'text'" in text:
            try:
                import ast
                parsed = ast.literal_eval(text)
                if isinstance(parsed, dict) and "text" in parsed:
                    text = parsed["text"]
            except Exception as e:
                logger.warning(f"Failed to ast.parse stringified dict: {e}")
                # Regex fallback for when ast fails (e.g. unescaped quotes)
                import re
                match = re.search(r"'text':\s*'(.*?)'}", text, re.DOTALL)
                if match:
                    text = match.group(1)
                    # Unescape newlines if regex didn't do it
                    text = text.replace("\\n", "\n").replace("\\'", "'")

        try:
            # 1. Strip markdown code blocks
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]
            
            # 2. Strip C-style comments (// ...) which LLMs often add
            import re
            text = re.sub(r'//.*', '', text)
            
            # 3. Parse JSON
            return json.loads(text)
        except json.JSONDecodeError as e:
            logger.error(f"JSON Parse Error: {e}. Text: {text[:500]}...")
            raise e

    def _create_book_digest(self, text: str, target_chars: int = 40000) -> str:
        """
        Creates a representative digest of a large book to fit within API limits 
        while preserving the structure (ToC, Intro, Chapters, Index).
        """
        total_len = len(text)
        if total_len <= target_chars:
            return text
        
        logger.info(f"Creating digest for large text ({total_len} chars). Target: {target_chars}")
        
        # 1. Head (First 15% or 15k chars): Capture ToC, Intro, Chapter 1
        head_limit = 15000
        digest = [text[:head_limit]]
        
        # 2. Tail (Last 5% or 5k chars): Capture Index, Conclusion
        tail_limit = 5000
        digest.append(f"\n... [SKIPPED {total_len - head_limit - tail_limit} CHARS] ...\n")
        digest.append(text[-tail_limit:])
        
        # 3. Middle Sampling (If we have space)
        # We want to sample chunks from the middle to catch chapter headers
        remaining_budget = target_chars - (head_limit + tail_limit)
        if remaining_budget > 0:
            # Create 10 samples from the middle section
            middle_text = text[head_limit:-tail_limit]
            step = len(middle_text) // 10
            sample_size = remaining_budget // 10
            
            middle_samples = []
            for i in range(1, 10):
                start = i * step
                end = start + sample_size
                middle_samples.append(f"\n... [SAMPLE @ {int((start/len(middle_text))*100)}%] ...\n")
                middle_samples.append(middle_text[start:end])
            
            # Insert middle samples between head and tail
            digest = [text[:head_limit]] + middle_samples + [f"\n... [END SAMPLES] ...\n" + text[-tail_limit:]]

        return "".join(digest)

    def _repair_graph(self, data: dict) -> dict:
        """
        Ensures the graph is fully connected and has a valid structure.
        1. Validates node/edge formats.
        2. Ensures a single Root node exists.
        3. Connects all orphan nodes to the Root.
        """
        nodes = data.get("nodes", [])
        edges = data.get("edges", [])
        
        if not nodes:
            return {"nodes": [], "edges": []}

        # 1. Sanitize IDs and Labels
        node_map = {str(n["id"]): n for n in nodes}
        valid_edges = []
        
        # 2. Validate Edges
        for edge in edges:
            src = str(edge.get("source"))
            tgt = str(edge.get("target"))
            if src in node_map and tgt in node_map and src != tgt:
                valid_edges.append({"source": src, "target": tgt, "label": edge.get("label", "related to")})
        
        # 3. Find or Create Root
        # Look for a node explicitly marked as 'root'
        root_node = next((n for n in nodes if n.get("type") == "root"), None)
        
        if not root_node:
            # Heuristic: Node with most outgoing edges or the first node
            if nodes:
                root_node = nodes[0]
                root_node["type"] = "root"
        
        if not root_node:
             # Should not happen if nodes exist, but safety first
             return {"nodes": [], "edges": []}

        root_id = str(root_node["id"])

        # 4. Connect Orphans
        # An orphan is any node (except root) that has no incoming edges
        nodes_with_parents = set(e["target"] for e in valid_edges)
        
        new_edges = []
        for n in nodes:
            n_id = str(n["id"])
            if n_id != root_id and n_id not in nodes_with_parents:
                # Connect orphan to root
                logger.info(f"Repairing orphan node: {n['label']} -> connected to Root")
                new_edges.append({
                    "source": root_id,
                    "target": n_id,
                    "label": "includes" 
                })
        
        final_edges = valid_edges + new_edges
        
        return {"nodes": list(node_map.values()), "edges": final_edges}

    @retry(
        retry=retry_if_exception_type(ResourceExhausted),
        stop=stop_after_attempt(3),
        wait=wait_exponential(multiplier=2, min=4, max=20),
        reraise=True
    )
    async def generate_graph(self, text: str):
        try:
            # 1. Create a smart digest of the book
            safe_text = self._create_book_digest(text)
            
            # 2. Generate Graph with Retries for Empty Responses
            logger.info(f"Generating graph with LLM using digest of length {len(safe_text)}...")
            
            max_retries = 3
            response_content = ""
            
            for attempt in range(max_retries):
                try:
                    # Get raw response first
                    chain = self.chain
                    response = await chain.ainvoke({"text": safe_text})
                    
                    # Handle various response formats (String, List, or Dict/JSON string)
                    raw_content = response.content if hasattr(response, 'content') else str(response)
                    
                    if isinstance(raw_content, str):
                        # Check if it's a stringified dict (common with some LangChain/Google adapters)
                        if raw_content.strip().startswith("{") and "'text':" in raw_content:
                            try:
                                import ast
                                parsed = ast.literal_eval(raw_content)
                                response_content = parsed.get("text", raw_content)
                            except:
                                response_content = raw_content
                        else:
                            response_content = raw_content
                    elif isinstance(raw_content, list):
                        response_content = "".join([str(item) for item in raw_content])
                    elif isinstance(raw_content, dict):
                        response_content = raw_content.get("text", str(raw_content))
                    else:
                        response_content = str(raw_content)
                    
                    # Log the raw response for debugging
                    with open("backend_debug.log", "a", encoding="utf-8") as f:
                        f.write(f"LLM RESPONSE (Attempt {attempt+1}): {response_content[:500]}...\n")

                    # If valid response, break loop
                    if response_content and response_content.strip():
                        break
                    
                    logger.warning(f"Attempt {attempt+1}: LLM returned empty response. Retrying...")
                    
                except Exception as e:
                    logger.error(f"Attempt {attempt+1} failed: {e}")
                    if attempt == max_retries - 1:
                        raise e

            # Parse JSON safely
            if not response_content or not response_content.strip():
                logger.error("LLM returned empty response")
                return {
                    "nodes": [{"id": "error", "label": "Error: Empty Response from AI", "type": "root"}],
                    "edges": []
                }

            result = self._parse_json_safely(response_content)

            # Defensive Check: Handle if LLM returns a LIST of nodes instead of a dict
            if isinstance(result, list):
                if len(result) > 0 and isinstance(result[0], dict):
                     # Case: [{"nodes": [...], "edges": [...]}] (List containing the graph object)
                     if "nodes" in result[0]:
                         result = result[0]
                     # Case: [{"id": "...", ...}, ...] (List of nodes)
                     elif "id" in result[0]:
                         logger.warning("LLM returned a list of nodes. Attempting to repair.")
                         result = {"nodes": result, "edges": []}
                     else:
                         logger.warning(f"LLM returned an unrecognized list format: {str(result)[:100]}...")
                         result = {"nodes": [], "edges": []}
                else:
                    logger.warning(f"LLM returned an empty or invalid list: {str(result)[:100]}")
                    result = {"nodes": [], "edges": []}
            elif not isinstance(result, dict):
                 logger.warning(f"LLM returned unexpected type {type(result)}: {str(result)[:100]}")
                 result = {"nodes": [], "edges": []}
            
            # 3. Repair & Validate Graph (Self-Healing)
            # This ensures we never get disconnected "islands"
            final_graph = self._repair_graph(result)
            
            return final_graph
            
        except ResourceExhausted as e:
            logger.error("Quota exceeded (429). Retrying...")
            raise e 
        except json.JSONDecodeError as e:
            logger.error(f"JSON Parse Error: {e}")
            return {
                "nodes": [{"id": "error", "label": "Error: Invalid JSON from AI", "type": "root"}],
                "edges": []
            }
        except Exception as e:
            logger.error(f"Error generating graph: {e}")
            return {
                "nodes": [{"id": "error", "label": f"Error: {str(e)[:50]}...", "type": "root"}],
                "edges": []
            }

graph_service = GraphService()

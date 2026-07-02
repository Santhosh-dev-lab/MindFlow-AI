import os
import asyncio
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
import time

load_dotenv()

async def test_gemini():
    print("Testing Gemini API...")
    try:
        llm = ChatGoogleGenerativeAI(
            model="gemini-flash-latest",
            temperature=0.2,
            timeout=120,
            google_api_key=os.getenv("GOOGLE_API_KEY")
        )
        start_time = time.time()
        response = await llm.ainvoke("Write a short poem about coding.")
        end_time = time.time()
        
        print(f"Success! Response received in {end_time - start_time:.2f} seconds.")
        print(f"Response: {response.content}")
        
    except Exception as e:
        print(f"Error calling Gemini API: {type(e).__name__} - {e}")

if __name__ == "__main__":
    asyncio.run(test_gemini())

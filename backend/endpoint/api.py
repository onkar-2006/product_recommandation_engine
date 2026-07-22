import os
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from agent.workflow import agent

router = APIRouter()

class ResearchRequest(BaseModel):
    product_name: str

@router.post("/research")
async def run_research(request: ResearchRequest):
    if not request.product_name.strip():
        raise HTTPException(status_code=400, detail="Product name cannot be empty")
    
    # Check for API Keys in environment variables
    groq_key = os.getenv("GROQ_API_KEY")
    tavily_key = os.getenv("TAVILY_API_KEY")
    if not groq_key or not tavily_key or groq_key.startswith("your_") or tavily_key.startswith("your_"):
        raise HTTPException(
            status_code=400,
            detail="API keys missing. Please configure GROQ_API_KEY and TAVILY_API_KEY in the backend/.env file."
        )
        
    try:
        initial_state = {
            "product_name": request.product_name,
            "messages": [],
            "extracted_deals": [],
            "recommendation": "",
            "error": ""
        }
        
        # Invoke the LangGraph agent
        result = agent.invoke(initial_state)
        
        if result.get("error"):
            raise HTTPException(status_code=500, detail=result["error"])
            
        return {
            "product_name": result.get("product_name"),
            "extracted_deals": result.get("extracted_deals", []),
            "recommendation": result.get("recommendation", "")
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

import os
from typing import Dict, Any
from langchain_groq import ChatGroq
from langgraph.prebuilt import create_react_agent
from agent.state import AgentState
from agent.schema import DealList
from agent.tools import search_ecommerce_stores
from agent.prompt import (
    EXTRACTION_PROMPT, 
    RECOMMENDATION_PROMPT, 
    REACT_AGENT_SYSTEM_PROMPT, 
    REACT_AGENT_USER_TEMPLATE
)

# 1. Initialize the core ReAct agent (LLM + Tools)
def get_react_agent():
    model_name = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
    llm = ChatGroq(model=model_name, temperature=0.1)
    tools = [search_ecommerce_stores]
    
    return create_react_agent(llm, tools, prompt=REACT_AGENT_SYSTEM_PROMPT)

# Instantiate the ReAct agent
react_agent = get_react_agent()

# 2. Node Implementations

def run_react_agent_node(state: AgentState) -> Dict[str, Any]:
    """Node that invokes the ReAct agent to perform web search and information gathering."""
    product = state["product_name"]
    user_query = REACT_AGENT_USER_TEMPLATE.format(product_name=product)
    
    try:
        # Run the pre-compiled react agent with the query and a recursion limit
        response = react_agent.invoke(
            {"messages": [("user", user_query)]},
            config={"recursion_limit": 6}
        )
        
        # Extract the cleaned product name from the search tool call if available
        messages = response.get("messages", [])
        cleaned_product_name = product
        for msg in messages:
            if hasattr(msg, "tool_calls") and msg.tool_calls:
                for tc in msg.tool_calls:
                    if tc.get("name") == "search_ecommerce_stores":
                        args = tc.get("args", {})
                        if "product_name" in args and args["product_name"].strip():
                            cleaned_product_name = args["product_name"]
                            break
        
        return {
            "product_name": cleaned_product_name,
            "messages": response["messages"],
            "error": ""
        }
    except Exception as e:
        return {
            "error": f"ReAct agent tool execution failed: {str(e)}"
        }

def extract_deals_node(state: AgentState) -> Dict[str, Any]:
    """Node to parse ReAct agent's gathered info and extract structured product details."""
    if state.get("error"):
        return {"extracted_deals": []}
    
    messages = state.get("messages", [])
    if not messages:
        return {"error": "No messages found from ReAct agent search.", "extracted_deals": []}
    
    # Gather search results from all ToolMessages, falling back to the last message content
    tool_contents = [msg.content for msg in messages if msg.__class__.__name__ == "ToolMessage"]
    search_results = "\n\n".join(tool_contents) if tool_contents else messages[-1].content
    
    try:
        model_name = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        llm = ChatGroq(model=model_name, temperature=0.1)
        structured_llm = llm.with_structured_output(DealList)
        
        prompt_val = EXTRACTION_PROMPT.format_messages(
            product_name=state["product_name"],
            search_results=search_results
        )
        
        structured_output = structured_llm.invoke(prompt_val)
        return {"extracted_deals": structured_output.deals}
    except Exception as e:
        return {"error": f"Deal extraction failed: {str(e)}", "extracted_deals": []}

def recommend_deal_node(state: AgentState) -> Dict[str, Any]:
    """Node to generate buying recommendations based on extracted deals."""
    if state.get("error") or not state.get("extracted_deals"):
        return {"recommendation": "Unable to generate recommendation due to previous errors or no deals found."}
    
    try:
        model_name = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        llm = ChatGroq(model=model_name, temperature=0.3)
        
        deals = state["extracted_deals"]
        deals_text = ""
        for idx, d in enumerate(deals):
            deals_text += (
                f"Deal #{idx+1}:\n"
                f"- Store: {d.store}\n"
                f"- Price: {d.price}\n"
                f"- URL: {d.url}\n"
                f"- Availability: {d.availability}\n"
                f"- Delivery: {d.delivery}\n\n"
            )
            
        prompt_val = RECOMMENDATION_PROMPT.format_messages(
            product_name=state["product_name"],
            deals_list=deals_text
        )
        
        response = llm.invoke(prompt_val)
        return {"recommendation": response.content}
    except Exception as e:
        return {"error": f"Recommendation generation failed: {str(e)}", "recommendation": "Failed to generate recommendation."}

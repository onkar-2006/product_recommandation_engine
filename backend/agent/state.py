from typing import List, Dict, Any, TypedDict, Annotated
from agent.schema import ProductDetail
from langchain_core.messages import BaseMessage
from langgraph.graph.message import add_messages

class AgentState(TypedDict):
    product_name: str
    messages: Annotated[list[BaseMessage], add_messages]
    extracted_deals: List[ProductDetail]
    recommendation: str
    error: str

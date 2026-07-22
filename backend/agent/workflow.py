from langgraph.graph import StateGraph, END
from agent.state import AgentState
from agent.node import run_react_agent_node, extract_deals_node, recommend_deal_node

def create_research_graph() -> StateGraph:
    workflow = StateGraph(AgentState)
    
    # Add nodes
    workflow.add_node("react_agent", run_react_agent_node)
    workflow.add_node("extract_deals", extract_deals_node)
    workflow.add_node("recommend_deal", recommend_deal_node)
    
    # Setup execution flow
    workflow.set_entry_point("react_agent")
    workflow.add_edge("react_agent", "extract_deals")
    workflow.add_edge("extract_deals", "recommend_deal")
    workflow.add_edge("recommend_deal", END)
    
    return workflow.compile()

# Compile the agent graph
agent = create_research_graph()

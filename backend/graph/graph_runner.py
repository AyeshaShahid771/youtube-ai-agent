from agents.faq_agent import faq_agent_node
from graph.nodes import detect_input_channel, route_by_intent
from langgraph.graph import END, StateGraph
from typing import TypedDict, Optional


class GraphState(TypedDict):
    text: str
    input_type: Optional[str]
    intent: Optional[str]
    response: Optional[str]


def build_graph():
    builder = StateGraph(GraphState)

    builder.add_node("detect_input_channel", detect_input_channel)
    builder.add_node("route_by_intent", route_by_intent)
    builder.add_node("faq_agent", faq_agent_node)

    builder.set_entry_point("detect_input_channel")
    builder.add_edge("detect_input_channel", "route_by_intent")

    builder.add_conditional_edges(
        "route_by_intent",
        lambda state: state["intent"],
        {
            "faq": "faq_agent",
            "fallback": END,
        },
    )

    builder.add_edge("faq_agent", END)

    return builder.compile()

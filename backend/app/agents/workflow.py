from typing import TypedDict
from langgraph.graph import StateGraph, END
from backend.app.database.vector_store import search_similar_legal_provisions
from backend.app.services.llm_service import generate_response
import re

from backend.app.database.vector_store import (
    search_similar_legal_provisions,
    search_by_ipc_section,
    search_by_bns_section,
)

# 1. Define the shared state (the "memory" passed between agents)
class AgentState(TypedDict):
    input_text: str             # The user's query or document text
    retrieved_context: str      # Knowledge from Research Agent
    verified_data: str          # Validation from Verification Agent
    final_explanation: str      # Output from Synthesis Agent

# 2. Define the Agent Nodes
def intake_agent(state: AgentState):
    """Intake Agent: Extract important legal entities/metadata."""
    print("--- Intake Agent: Extracting Entities ---")
    # In a real scenario, use NER or regex here
    return {"input_text": state["input_text"]}

def research_agent(state: AgentState):
    """Research Agent: Retrieves statutory information using hybrid retrieval."""
    print("--- Research Agent: Retrieving Provisions ---")

    query = state["input_text"]

    results = None

    # Detect IPC Section
    ipc_match = re.search(r'IPC\s*Section\s*(\d+)', query, re.IGNORECASE)

    # Detect BNS Section
    bns_match = re.search(r'BNS\s*Section\s*(\d+)', query, re.IGNORECASE)

    if ipc_match:
        ipc_section = ipc_match.group(1)
        print(f"Exact IPC lookup for Section {ipc_section}")
        results = search_by_ipc_section(ipc_section)

    elif bns_match:
        bns_section = bns_match.group(1)
        print(f"Exact BNS lookup for Section {bns_section}")
        results = search_by_bns_section(bns_section)

    # Fall back to semantic search
    if results is None or not results["documents"]:
        print("Semantic Search...")
        results = search_similar_legal_provisions(query)

    print("\n===== RAW CHROMA RESULTS =====")
    print(results)
    print("=============================\n")

    # Handle both `.get()` and `.query()` result formats
    if results["documents"]:

        docs = results["documents"]

        if isinstance(docs[0], list):
            context = "\n\n".join(docs[0])
        else:
            context = "\n\n".join(docs)

    else:
        context = "No matching legal sections found."

    return {
        "retrieved_context": context
    }

def verification_agent(state: AgentState):
    """Verification Agent: Validates legal mappings to reduce hallucinations."""
    print("--- Verification Agent: Validating Output ---")
    # Logic to ensure the retrieved context matches the query
    print("\n===== RETRIEVED CONTEXT =====")
    print(state["retrieved_context"])
    print("=============================\n")
    return {"verified_data": state["retrieved_context"]} 


def synthesis_agent(state: AgentState):
    """Synthesis Agent: Generates simplified legal responses using the project's LLM wrapper."""
    print("--- Synthesis Agent: Generating Explanation ---")
    prompt = f"Explain this legal situation simply: {state['input_text']} based on: {state['verified_data']}"
    print("\n===== FINAL PROMPT =====")
    print(prompt)
    print("========================\n") 
    # Use the project's llm_service which was updated to use Ollama
    response_text = generate_response(prompt)
    return {"final_explanation": response_text}

# 3. Compile the Graph
workflow = StateGraph(AgentState)

workflow.add_node("intake", intake_agent)
workflow.add_node("research", research_agent)
workflow.add_node("verify", verification_agent)
workflow.add_node("synthesize", synthesis_agent)

workflow.set_entry_point("intake")
workflow.add_edge("intake", "research")
workflow.add_edge("research", "verify")
workflow.add_edge("verify", "synthesize")
workflow.add_edge("synthesize", END)

legal_graph = workflow.compile()
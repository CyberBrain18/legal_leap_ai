import os
from dotenv import load_dotenv

from backend.app.database.vector_store import search_similar_legal_provisions
from ..services.llm_service import generate_response

load_dotenv()


def summarize_legal_document(title: str, content: str):

    relevant_context = search_similar_legal_provisions(
        query=content,
        n_results=2
    )

    context_text = (
        "\n".join(relevant_context["documents"][0])
        if relevant_context["documents"]
        else "No relevant statutes found."
    )

    prompt = f"""
    You are a legal synthesis agent.

    Using the retrieved legal provisions, provide a simplified legal explanation.

    Retrieved Legal Provisions:
    {context_text}

    Document Title:
    {title}

    Document Content:
    {content}
    """

    response = generate_response(prompt)

    return response
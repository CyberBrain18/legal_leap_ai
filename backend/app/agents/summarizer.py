import os
from dotenv import load_dotenv

from ..database.vector_store import search_similar_legal_provisions
from ..services.llm_service import generate_response

load_dotenv()


def summarize_legal_document(title: str, content: str) -> str:
    """
    Summarizes a legal document in plain language.

    Strategy (anti-hallucination):
    - Retrieves matching statutes from ChromaDB vector store for grounding.
    - Instructs the LLM to ONLY use the provided document text and retrieved
      statutes.  It must not invent facts, sections, or obligations not
      present in the source material.
    - Asks for a short, structured, plain-English summary targeted at a
      layperson who received this notice.
    """

    # Trim very long content to avoid overloading the small model
    MAX_CONTENT_CHARS = 3000
    trimmed_content = content[:MAX_CONTENT_CHARS]
    if len(content) > MAX_CONTENT_CHARS:
        trimmed_content += "\n\n[Document truncated for brevity — full text stored in database]"

    # Retrieve the most relevant statutes from ChromaDB
    relevant_context = search_similar_legal_provisions(
        query=trimmed_content,
        n_results=3,
    )

    context_text = (
        "\n\n".join(relevant_context["documents"][0])
        if relevant_context["documents"] and relevant_context["documents"][0]
        else "No matching statutory provisions found in the knowledge base."
    )

    prompt = f"""You are a legal assistant helping a common person understand a legal notice they received.

RULES — you MUST follow these strictly:
1. Only use information present in the DOCUMENT TEXT below. Do not invent names, dates, amounts, or legal sections.
2. If a fact is unclear or missing from the document, say "Not specified in the document."
3. Use simple, everyday language. Avoid legal jargon.
4. Keep your response concise and structured.
5. Do not give legal advice. End with a note to consult a qualified advocate.

---
RELEVANT LEGAL STATUTES (for reference only — do not cite sections not mentioned in the document):
{context_text}

---
DOCUMENT TITLE: {title}

DOCUMENT TEXT:
{trimmed_content}

---
Now write a plain-English explanation of this legal notice with these sections:

**What is this notice about?**
(1-2 sentences explaining the core issue)

**Who sent it and to whom?**
(Sender and recipient if mentioned)

**What does it demand or claim?**
(List the specific demands, amounts, or actions requested)

**What legal sections are mentioned?**
(Only list sections explicitly mentioned in the document above)

**What should the recipient do next?**
(Practical next steps — and remind them to consult a lawyer)
"""

    return generate_response(prompt)
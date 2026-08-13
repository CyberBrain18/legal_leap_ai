from typing import Dict, Any
from ..database.vector_store import add_document_to_vector_db


def index_document(doc_id: int, content: str, metadata: Dict[str, Any] | None = None) -> Dict[str, Any]:
    """Index a document into the vector DB using the project's existing helper.

    Returns a dict with success flag and optional error message.
    """
    try:
        add_document_to_vector_db(doc_id=str(doc_id), content=content, metadata=metadata or {})
        return {"success": True}
    except Exception as exc:
        # Surface the error to caller so it can choose to retry or log
        return {"success": False, "error": str(exc)}

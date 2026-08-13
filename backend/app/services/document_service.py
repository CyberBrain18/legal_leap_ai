from typing import Optional, Dict, Any
from ..db_client import get_db_connection


def create_document(title: str, content: str, category: Optional[str] = None, language: Optional[str] = None, metadata: Optional[Dict[str, Any]] = None) -> int:
    """Insert a document into the documents table and return the new document id.

    This intentionally does not perform vector indexing so callers can decide how to handle indexing failures.
    """
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        query = """
            INSERT INTO documents (title, content, category, language)
            VALUES (%s, %s, %s, %s)
            RETURNING id
        """

        cur.execute(query, (title, content, category, language))
        new_id = cur.fetchone()[0]
        print("DEBUG new_id:", new_id)

        conn.commit()
        return int(new_id)

    except Exception:
        if conn:
            conn.rollback()
        raise
    finally:
        if conn:
            conn.close()


def get_document(doc_id: int) -> Optional[Dict[str, Any]]:
    conn = None
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT id, title, content, category, language FROM documents WHERE id = %s", (doc_id,))
        row = cur.fetchone()
        cur.close()
        if not row:
            return None

        return {"id": row[0], "title": row[1], "content": row[2], "category": row[3], "language": row[4]}

    finally:
        if conn:
            conn.close()


from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, File, Form, HTTPException, UploadFile

from .db_client import get_db_connection
from .models import LegalDocument
from .agents.summarizer import summarize_legal_document
from .database.vector_store import add_document_to_vector_db
from .services.ocr_service import extract_text

from .agents.workflow import legal_graph

from .services.document_service import create_document
from .services.vector_service import index_document



app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/db-status")
def check_db():
    try:
        conn = get_db_connection()
        conn.close()
        return {"status": "Database connected successfully"}
    except Exception as e:
        return {"status": "Database error", "error": str(e)}

@app.post("/ocr")
async def ocr_document(file: UploadFile = File(...), lang: str = Form("eng")):
    try:
        file_bytes = await file.read()
        text = extract_text(file_bytes, content_type=file.content_type, lang=lang)
        return {"text": text, "lang": lang}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    finally:
        await file.close()

@app.post("/process-document")
async def process_document(file: UploadFile = File(...), title: str = Form(None), category: str = Form(None), lang: str = Form("eng")):
    try:
        file_bytes = await file.read()
        # Extract text using existing OCR service
        text = extract_text(file_bytes, content_type=file.content_type, lang=lang)

        # Prepare document metadata
        doc_title = title if title else (file.filename or "Untitled Document")
        doc_category = category if category else "Uncategorized"

        # Save to database (document_service handles DB insertion)
        new_id = create_document(title=doc_title, content=text, category=doc_category, language=lang, metadata={"filename": file.filename})

        # Index into vector DB (separate service so failures don't lose the document)
        idx_result = index_document(doc_id=new_id, content=text, metadata={"title": doc_title, "category": doc_category})
        indexed = idx_result.get("success", False)

        return {"document_id": new_id, "text": text, "indexed": indexed, "message": "Document processed successfully"}

    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    finally:
        await file.close()


@app.post("/upload-document")
def upload_document(doc: LegalDocument):
    try:
        # 1. Establish the connection
        conn = get_db_connection()
        cur = conn.cursor()
        
        query = """
            INSERT INTO documents (title, content, category)
            VALUES (%s, %s, %s)
            RETURNING id
        """

        cur.execute(query, (doc.title, doc.content, doc.category))

        new_id = cur.fetchone()[0]

        conn.commit()
        
        
        # 5. Cleanup
        cur.close()
        conn.close()
        add_document_to_vector_db(
            doc_id=str(new_id), # Ensure you have the ID from your DB insert
            content=doc.content,
            metadata={"title": doc.title, "category": doc.category}
        )
        
        return {"message": "Document saved to database successfully!", "doc_id": new_id, "data": doc}
    
    except Exception as e:
        # If something breaks (like a connection error), send back an error message
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/summarize/{doc_id}")
def summarize_document(doc_id: int):
    # 1. Fetch from database
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT title, content FROM documents WHERE id = %s", (doc_id,))
    row = cur.fetchone()
    cur.close()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Document not found")
    
    title, content = row
    
    # 2. Call your Agent (The "Brain")
    summary_result = summarize_legal_document(title=title, content=content)
    
    return {"doc_id": doc_id, "summary": summary_result}

@app.post("/analyze-legal-case")
def analyze_case(query: str):
    # This invokes the entire agentic pipeline at once[cite: 1]
    result = legal_graph.invoke({"input_text": query})
    return {"summary": result["final_explanation"]}

    
@app.get("/get-document/{doc_id}")
def get_document(doc_id: int):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        
        # Fetch the document by its ID
        cur.execute("SELECT title, content, category FROM documents WHERE id = %s", (doc_id,))
        row = cur.fetchone()
        
        cur.close()
        conn.close()
        
        if row:
            return {"title": row[0], "content": row[1], "category": row[2]}
        else:
            raise HTTPException(status_code=404, detail="Document not found")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
_chroma_client = None
_collection = None
_model = None

def get_vector_count():
    _init_vector_store()
    return _collection.count()

def _init_vector_store():
    global _chroma_client, _collection, _model
    if _chroma_client is not None and _collection is not None and _model is not None:
        return

    try:
        import chromadb
    except ModuleNotFoundError as e:
        raise ModuleNotFoundError(
            "chromadb is not installed. Install it with: `pip install chromadb`"
        ) from e

    try:
        from sentence_transformers import SentenceTransformer
    except ModuleNotFoundError as e:
        raise ModuleNotFoundError(
            "sentence-transformers is not installed. Install it with: `pip install sentence-transformers`"
        ) from e

    # Initialize the vector database and model
    _chroma_client = chromadb.PersistentClient(path="./backend/app/chroma_db")
    _collection = _chroma_client.get_or_create_collection(name="legal_documents")
    _model = SentenceTransformer('all-MiniLM-L6-v2')

def add_document_to_vector_db(doc_id: str, content: str, metadata: dict):
    _init_vector_store()
    # Generate embedding
    embedding = _model.encode(content).tolist()
    # Store in ChromaDB
    _collection.add(
        ids=[str(doc_id)],
        embeddings=[embedding],
        documents=[content],
        metadatas=[metadata]
    )

def search_similar_legal_provisions(query: str, n_results=3):
    _init_vector_store()
    # Generate query embedding
    query_embedding = _model.encode(query).tolist()
    # Search the collection
    results = _collection.query(
        query_embeddings=[query_embedding],
        n_results=n_results
    )
    return results

def search_by_ipc_section(ipc_section: str):
    _init_vector_store()

    results = _collection.get(
        where={"ipc_section": ipc_section}
    )

    return results

def search_by_bns_section(bns_section: str):
    _init_vector_store()
    return _collection.get(where={"bns_section": bns_section})
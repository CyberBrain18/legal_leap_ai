import sys
import types
from fastapi.testclient import TestClient

# Stub out backend.app.agents.workflow to avoid langgraph import during tests
workflow_mod = types.ModuleType('backend.app.agents.workflow')
workflow_mod.legal_graph = types.SimpleNamespace(invoke=lambda x: {'final_explanation': 'stub'})
sys.modules['backend.app.agents.workflow'] = workflow_mod

# Now import the app
from backend.app.main import app

client = TestClient(app)


def test_process_document_success(monkeypatch):
    # Mock OCR
    def fake_extract_text(file_bytes, content_type=None, lang='eng'):
        return 'EXTRACTED TEXT'

    # Patch the function imported in main so the route handler uses the fake
    monkeypatch.setattr('backend.app.main.extract_text', fake_extract_text)

    # Mock document creation
    def fake_create_document(title, content, category=None, language=None, metadata=None):
        assert content == 'EXTRACTED TEXT'
        return 123

    monkeypatch.setattr('backend.app.main.create_document', fake_create_document)

    # Mock vector indexing
    def fake_index_document(doc_id, content, metadata=None):
        assert doc_id == 123
        return {'success': True}

    monkeypatch.setattr('backend.app.main.index_document', fake_index_document)

    files = {'file': ('test.pdf', b'%PDF-1.4 fake', 'application/pdf')}
    response = client.post('/process-document', files=files, data={'lang': 'eng'})
    assert response.status_code == 200
    data = response.json()
    assert data['document_id'] == 123
    assert data['indexed'] is True
    assert data['text'] == 'EXTRACTED TEXT'


def test_process_document_index_failure(monkeypatch):
    def fake_extract_text(file_bytes, content_type=None, lang='eng'):
        return 'EXTRACTED'

    monkeypatch.setattr('backend.app.main.extract_text', fake_extract_text)

    def fake_create_document(title, content, category=None, language=None, metadata=None):
        return 456

    monkeypatch.setattr('backend.app.main.create_document', fake_create_document)

    def fake_index_document(doc_id, content, metadata=None):
        return {'success': False, 'error': 'index error'}

    monkeypatch.setattr('backend.app.services.vector_service.index_document', fake_index_document)

    files = {'file': ('test.pdf', b'%PDF-1.4 fake', 'application/pdf')}
    response = client.post('/process-document', files=files)
    assert response.status_code == 200
    data = response.json()
    assert data['document_id'] == 456
    assert data['indexed'] is False
    assert data['text'] == 'EXTRACTED'


def test_process_document_ocr_error(monkeypatch):
    def fake_extract_text(file_bytes, content_type=None, lang='eng'):
        raise ValueError('unsupported file')

    monkeypatch.setattr('backend.app.main.extract_text', fake_extract_text)

    files = {'file': ('test.txt', b'not a pdf', 'text/plain')}
    response = client.post('/process-document', files=files)
    assert response.status_code == 400
    assert 'unsupported file' in response.json()['detail']

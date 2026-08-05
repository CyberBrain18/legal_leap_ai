from pydantic import BaseModel
from typing import Optional

class LegalDocument(BaseModel):
    title: str
    content: str
    category: str  # e.g., "Smart Contract", "Terms of Service"
    summary: Optional[str] = None  # The AI will fill this in later
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class PatientCreate(BaseModel):
    id: str
    name: str
    age: int

class NoteCreate(BaseModel):
    patient_id: str
    note_text: str
    note_type: str = "clinical_note"
    recorded_at: datetime
    source: str = "manual"

class QueryRequest(BaseModel):
    patient_id: str
    question: str = Field(..., min_length=3, max_length=1000)

class SourceChunk(BaseModel):
    note_id: str
    chunk_text: str
    recorded_at: datetime
    similarity: float
    grounded: bool = True

class ClaimVerdict(BaseModel):
    claim: str
    status: str
    similarity: float
    nli_label: str
    nli_score: float
    source_index: Optional[int] = None
    method: str = "cosine"

class SecurityReport(BaseModel):
    injection_blocked: bool
    injection_score: float
    dropped_chunks: int = 0
    pii_redacted: bool
    absolute_k_violations: int
    grounding_pass_rate: float
    verdict: str
    provider: str = "unknown"

class QueryResponse(BaseModel):
    answer: str
    sources: list[SourceChunk]
    timeline: list[dict]
    security: SecurityReport
    claims: list[ClaimVerdict] = []
    trace_id: Optional[str] = None
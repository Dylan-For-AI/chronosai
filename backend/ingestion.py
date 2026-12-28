import json
import uuid
import numpy as np
from transformers import pipeline
from sentence_transformers import SentenceTransformer
from db import get_pg, get_qdrant
from schemas import NoteCreate
from config import settings

_ner = None
_embedder = None

def _get_ner():
    global _ner
    if _ner is None:
        _ner = pipeline(
            "token-classification",
            model="d4data/biomedical-ner-all",
            aggregation_strategy="simple",
        )
    return _ner

def _get_embedder():
    global _embedder
    if _embedder is None:
        _embedder = SentenceTransformer(settings.embedding_model)
    return _embedder

def _chunk_text(text: str, size: int = 300, overlap: int = 50) -> list[str]:
    words = text.split()
    if len(words) <= size:
        return [text]
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + size, len(words))
        chunks.append(" ".join(words[start:end]))
        start += size - overlap
    return chunks

def _json_safe(obj):
    if isinstance(obj, dict):
        return {str(k): _json_safe(v) for k, v in obj.items()}
    if isinstance(obj, (list, tuple)):
        return [_json_safe(v) for v in obj]
    if isinstance(obj, np.floating):
        return float(obj)
    if isinstance(obj, np.integer):
        return int(obj)
    if isinstance(obj, (str, int, float, bool)) or obj is None:
        return obj
    return str(obj)

async def ingest_note(note: NoteCreate) -> dict:
    try:
        entities = _get_ner()(note.note_text[:1500])
    except Exception:
        entities = []

    entities_safe = _json_safe(entities[:50])
    chunks = _chunk_text(note.note_text)
    embs = _get_embedder().encode(chunks).tolist()
    note_id = str(uuid.uuid4())

    pg = await get_pg()
    qdrant = await get_qdrant()

    await pg.execute(
        """INSERT INTO clinical_notes
           (id, patient_id, note_text, note_type, recorded_at, source, entities)
           VALUES ($1,$2,$3,$4,$5,$6,$7)""",
        note_id, note.patient_id, note.note_text, note.note_type,
        note.recorded_at, note.source, json.dumps(entities_safe),
    )

    points = []
    for i, (chunk, emb) in enumerate(zip(chunks, embs)):
        points.append({
            "id": str(uuid.uuid4()),
            "vector": emb,
            "payload": {
                "note_id": note_id,
                "patient_id": note.patient_id,
                "chunk_index": i,
                "chunk_text": chunk,
                "recorded_at": note.recorded_at.isoformat(),
                "note_type": note.note_type,
            },
        })
    if points:
        await qdrant.upsert(collection_name="clinical_notes", points=points)

    return {"note_id": note_id, "chunks": len(chunks), "entities": len(entities_safe)}
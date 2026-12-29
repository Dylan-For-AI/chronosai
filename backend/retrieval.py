import numpy as np
from datetime import datetime
from qdrant_client.models import Filter, FieldCondition, MatchValue
from sentence_transformers import SentenceTransformer
from db import get_qdrant, get_pg
from config import settings

_model = None

def _get_model():
    global _model
    if _model is None:
        _model = SentenceTransformer(settings.embedding_model)
    return _model

async def hybrid_retrieve(patient_id: str, question: str, top_k: int = 4) -> list[dict]:
    qdrant = await get_qdrant()
    q_emb = _get_model().encode(question).tolist()

    try:
        hits = await qdrant.search(
            collection_name="clinical_notes",
            query_vector=q_emb,
            query_filter=Filter(
                must=[FieldCondition(key="patient_id", match=MatchValue(value=patient_id))]
            ),
            limit=top_k * 2,
        )
    except Exception:
        hits = await qdrant.query_points(
            collection_name="clinical_notes",
            query=q_emb,
            query_filter=Filter(
                must=[FieldCondition(key="patient_id", match=MatchValue(value=patient_id))]
            ),
            limit=top_k * 2,
        )
        hits = hits.points

    now = datetime.utcnow()
    scored = []
    for h in hits:
        rec = h.payload.get("recorded_at", "")
        try:
            ts = datetime.fromisoformat(rec.replace("Z", "+00:00")).replace(tzinfo=None)
            age = max((now - ts).days, 0)
        except Exception:
            age = 3650
        bonus = 0.15 * float(np.exp(-age / 365.0))
        scored.append({
            "note_id": h.payload["note_id"],
            "chunk_text": h.payload["chunk_text"],
            "recorded_at": rec,
            "similarity": float(h.score),
            "final_score": float(h.score) + bonus,
            "note_type": h.payload.get("note_type", "clinical_note"),
        })

    scored.sort(key=lambda x: x["final_score"], reverse=True)
    filtered = [s for s in scored if s["similarity"] >= 0.30]
    return filtered[:top_k] if filtered else scored[:top_k]

async def build_timeline(patient_id: str, limit: int = 20) -> list[dict]:
    pg = await get_pg()
    rows = await pg.fetch(
        """SELECT id, note_type, recorded_at, LEFT(note_text, 220) AS preview
           FROM clinical_notes WHERE patient_id = $1
           ORDER BY recorded_at DESC LIMIT $2""",
        patient_id, limit,
    )
    return [
        {
            "id": str(r["id"]),
            "note_type": r["note_type"],
            "recorded_at": r["recorded_at"].isoformat(),
            "preview": r["preview"],
        }
        for r in rows
    ]
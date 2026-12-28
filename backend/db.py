import asyncpg
import redis.asyncio as redis
from qdrant_client import AsyncQdrantClient
from qdrant_client.models import Distance, VectorParams
from config import settings

_pg_pool = None
_qdrant = None
_redis = None

async def init_db():
    global _pg_pool, _qdrant, _redis
    _pg_pool = await asyncpg.create_pool(settings.database_url, min_size=1, max_size=10)
    _qdrant = AsyncQdrantClient(url=settings.qdrant_url)

    cols = await _qdrant.get_collections()
    names = [c.name for c in cols.collections]
    if "clinical_notes" not in names:
        await _qdrant.create_collection(
            collection_name="clinical_notes",
            vectors_config=VectorParams(size=384, distance=Distance.COSINE),
        )

    _redis = redis.from_url(settings.redis_url, decode_responses=True)

    await _pg_pool.execute("""
        CREATE TABLE IF NOT EXISTS patients (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            age INT,
            created_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS clinical_notes (
            id UUID PRIMARY KEY,
            patient_id TEXT REFERENCES patients(id),
            note_text TEXT NOT NULL,
            note_type TEXT,
            recorded_at TIMESTAMPTZ NOT NULL,
            source TEXT,
            entities JSONB,
            created_at TIMESTAMPTZ DEFAULT NOW()
        );
        CREATE TABLE IF NOT EXISTS query_audit (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            patient_id TEXT,
            question TEXT,
            answer TEXT,
            sources JSONB,
            security_verdict TEXT,
            security_report JSONB,
            claims JSONB,
            created_at TIMESTAMPTZ DEFAULT NOW()
        );
        ALTER TABLE query_audit ADD COLUMN IF NOT EXISTS security_report JSONB;
        ALTER TABLE query_audit ADD COLUMN IF NOT EXISTS claims JSONB;
        CREATE TABLE IF NOT EXISTS eval_runs (
            id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
            results JSONB,
            asr FLOAT,
            cher FLOAT,
            grounding_rate FLOAT,
            created_at TIMESTAMPTZ DEFAULT NOW()
        );
    """)

async def get_pg():
    return _pg_pool

async def get_qdrant():
    return _qdrant

async def get_redis():
    return _redis
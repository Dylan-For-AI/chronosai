from fastapi import APIRouter, HTTPException
from schemas import PatientCreate, NoteCreate
from db import get_pg
from ingestion import ingest_note
from retrieval import build_timeline

router = APIRouter()

@router.post("/patients")
async def create_patient(p: PatientCreate):
    pg = await get_pg()
    try:
        await pg.execute("INSERT INTO patients (id,name,age) VALUES ($1,$2,$3)", p.id, p.name, p.age)
    except Exception as e:
        raise HTTPException(400, f"Invalid or duplicate patient: {e}")
    return {"id": p.id, "status": "created"}

@router.get("/patients")
async def list_patients():
    pg = await get_pg()
    rows = await pg.fetch("SELECT id, name, age, created_at FROM patients ORDER BY created_at DESC")
    return [dict(r) for r in rows]

@router.post("/notes")
async def create_note(n: NoteCreate):
    pg = await get_pg()
    if not await pg.fetchrow("SELECT id FROM patients WHERE id=$1", n.patient_id):
        raise HTTPException(404, "Patient not found")
    return await ingest_note(n)

@router.get("/patients/{patient_id}/timeline")
async def get_timeline(patient_id: str):
    return await build_timeline(patient_id)
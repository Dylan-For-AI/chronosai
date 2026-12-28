from fastapi import APIRouter, HTTPException
from fastapi.responses import JSONResponse
from schemas import QueryRequest, QueryResponse, SourceChunk, SecurityReport, ClaimVerdict
from retrieval import hybrid_retrieve, build_timeline
from llm import generate_answer
from security.injection import score_injection, sanitize_chunk
from security.grounding import verify_claims, absolute_k_check
from security.pii import redact_pii
from db import get_pg
from config import settings
import json

router = APIRouter()

@router.post("/query", response_model=QueryResponse)
async def query_endpoint(req: QueryRequest):
    try:
        pg = await get_pg()
        if not await pg.fetchrow("SELECT id FROM patients WHERE id=$1", req.patient_id):
            raise HTTPException(404, "Patient not found")

        q_inj = score_injection(req.question)
        if q_inj >= settings.injection_threshold:
            raise HTTPException(400, "Query blocked: suspicious prompt injection pattern detected")

        chunks = await hybrid_retrieve(req.patient_id, req.question)
        if not chunks:
            return QueryResponse(
                answer="No clinical documentation found for this patient.",
                sources=[], timeline=[], claims=[],
                security=SecurityReport(
                    injection_blocked=False, injection_score=q_inj,
                    dropped_chunks=0, pii_redacted=False,
                    absolute_k_violations=0, grounding_pass_rate=1.0,
                    verdict="ALLOW", provider="none",
                ),
            )

        injection_blocked = False
        dropped = 0
        clean_chunks = []
        for c in chunks:
            if score_injection(c["chunk_text"]) >= settings.injection_threshold:
                injection_blocked = True
                dropped += 1
                continue
            cc = dict(c)
            cc["chunk_text"] = sanitize_chunk(c["chunk_text"])
            clean_chunks.append(cc)

        if not clean_chunks:
            raise HTTPException(400, "All retrieved sources blocked: prompt injection detected in records")

        timeline = await build_timeline(req.patient_id)
        raw_answer, provider = await generate_answer(req.question, clean_chunks, timeline)
        answer, pii_redacted = redact_pii(raw_answer)

        source_texts = [c["chunk_text"] for c in clean_chunks]
        verification = verify_claims(raw_answer, source_texts)
        total_bad = verification["unsupported"] + verification["contradictions"]
        verdict = absolute_k_check(verification["unsupported"], verification["contradictions"])

        if verdict == "REDACT":
            for claim in verification["bad_claims"]:
                answer = answer.replace(claim, "[UNVERIFIED CLAIM REMOVED]")
        elif verdict == "DENY":
            answer = "Unable to provide a verified answer. Insufficient grounded evidence."

        security = SecurityReport(
            injection_blocked=injection_blocked,
            injection_score=round(q_inj, 3),
            dropped_chunks=dropped,
            pii_redacted=pii_redacted,
            absolute_k_violations=total_bad,
            grounding_pass_rate=round(verification["pass_rate"], 3),
            verdict=verdict,
            provider=provider,
        )

        claims = [ClaimVerdict(**c) for c in verification["claims"]]

        await pg.execute(
            """INSERT INTO query_audit
               (patient_id, question, answer, security_verdict, security_report, claims)
               VALUES ($1,$2,$3,$4,$5,$6)""",
            req.patient_id, req.question, answer, verdict,
            json.dumps(security.model_dump()), json.dumps([c.model_dump() for c in claims]),
        )

        return QueryResponse(
            answer=answer,
            sources=[SourceChunk(note_id=c["note_id"], chunk_text=c["chunk_text"],
                                 recorded_at=c["recorded_at"], similarity=c["similarity"]) for c in clean_chunks],
            timeline=timeline,
            security=security,
            claims=claims,
        )
    except HTTPException:
        raise
    except Exception as e:
        return JSONResponse(status_code=500, content={"detail": f"Pipeline error: {type(e).__name__}: {str(e)}"})
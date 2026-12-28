"""
Strict Grounding v2.2:
1. Exact-quote check (normalized substring) -> VERIFIED, method "exact".
2. NLI entailment/contradiction with correct direction (premise=source, hypothesis=claim).
3. Cosine fallback.
4. Meta sentences ("Not documented...") excluded from claims.
5. ABSOLUTE-K on absolute count of unsupported/contradicted claims.
"""
import re
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sentence_transformers import SentenceTransformer, CrossEncoder
from config import settings

_embedder = None
_nli = None

def get_embedder():
    global _embedder
    if _embedder is None:
        _embedder = SentenceTransformer(settings.embedding_model)
    return _embedder

def get_nli():
    global _nli
    if _nli is None:
        try:
            _nli = CrossEncoder(settings.nli_model)
        except Exception:
            _nli = False
    return _nli if _nli is not False else None

def _normalize_text(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", (s or "").lower()).strip()

def _is_meta_sentence(s: str) -> bool:
    low = (s or "").lower().strip()
    return (
        low.startswith("not documented in the available records")
        or low.startswith("unable to provide")
        or "insufficient grounded evidence" in low
        or low.startswith("no clinical documentation")
    )

def split_claims(text: str) -> list[str]:
    text = re.sub(r"\[SOURCE \d+\]", "", text or "")
    sentences = re.split(r"(?<=[.!?])\s+|\n+", text.strip())
    out = []
    for s in sentences:
        s = s.strip()
        if len(s) >= 12 and not _is_meta_sentence(s):
            out.append(s)
    return out

def _nli_classify(claim: str, source: str) -> tuple[str, float]:
    nli = get_nli()
    if nli is None:
        return "NEUTRAL", 0.0
    try:
        raw = nli.predict([(source, claim)])
        arr = np.array(raw, dtype=float).reshape(-1)
        ex = np.exp(arr - np.max(arr))
        probs = ex / ex.sum()
        cfg = nli.model.config.id2label
        idx = int(np.argmax(probs))
        label = str(cfg.get(idx, "neutral")).upper()
        if "CONTRA" in label:
            label = "CONTRADICTION"
        elif "ENTAIL" in label:
            label = "ENTAILMENT"
        else:
            label = "NEUTRAL"
        return label, float(probs[idx])
    except Exception:
        return "NEUTRAL", 0.0

def verify_claims(answer: str, sources: list[str]) -> dict:
    claims = split_claims(answer)
    if not claims:
        return {"claims": [], "pass_rate": 1.0, "unsupported": 0, "contradictions": 0, "bad_claims": []}
    if not sources:
        verdicts = [
            {"claim": c, "status": "UNSUPPORTED", "similarity": 0.0,
             "nli_label": "NEUTRAL", "nli_score": 0.0, "source_index": None, "method": "none"}
            for c in claims
        ]
        return {"claims": verdicts, "pass_rate": 0.0, "unsupported": len(claims), "contradictions": 0, "bad_claims": claims}

    emb_model = get_embedder()
    claim_embs = emb_model.encode(claims)
    source_embs = emb_model.encode(sources)
    norm_sources = [_normalize_text(s) for s in sources]

    verdicts = []
    bad_claims = []
    contradictions = 0
    unsupported = 0

    for claim, emb in zip(claims, claim_embs):
        norm_claim = _normalize_text(claim)
        exact_idx = None
        if norm_claim:
            for idx, ns in enumerate(norm_sources):
                if norm_claim and norm_claim in ns:
                    exact_idx = idx
                    break

        if exact_idx is not None:
            verdicts.append({
                "claim": claim, "status": "VERIFIED", "similarity": 1.0,
                "nli_label": "EXACT", "nli_score": 1.0,
                "source_index": exact_idx, "method": "exact",
            })
            continue

        sims = cosine_similarity([emb], source_embs)[0]
        best_idx = int(np.argmax(sims))
        best_sim = float(sims[best_idx])
        nli_label, nli_score = _nli_classify(claim, sources[best_idx])

        status = "UNSUPPORTED"
        method = "cosine"
        if nli_label == "CONTRADICTION" and nli_score >= settings.nli_contradiction_threshold:
            status = "CONTRADICTED"
            method = "nli"
            contradictions += 1
            bad_claims.append(claim)
        elif nli_label == "ENTAILMENT" and nli_score >= settings.nli_entailment_threshold:
            status = "VERIFIED"
            method = "nli"
        elif best_sim >= settings.grounding_similarity_threshold:
            status = "VERIFIED"
            method = "cosine"
        else:
            status = "UNSUPPORTED"
            method = "cosine"
            unsupported += 1
            bad_claims.append(claim)

        verdicts.append({
            "claim": claim, "status": status,
            "similarity": round(best_sim, 4),
            "nli_label": nli_label, "nli_score": round(nli_score, 4),
            "source_index": best_idx, "method": method,
        })

    verified = sum(1 for v in verdicts if v["status"] == "VERIFIED")
    pass_rate = verified / len(verdicts)
    return {
        "claims": verdicts, "pass_rate": pass_rate,
        "unsupported": unsupported, "contradictions": contradictions,
        "bad_claims": bad_claims,
    }

def compute_grounding(answer: str, sources: list[str]) -> tuple[float, int, list[str]]:
    res = verify_claims(answer, sources)
    total_bad = res["unsupported"] + res["contradictions"]
    return res["pass_rate"], total_bad, res["bad_claims"]

def absolute_k_check(unsupported_count: int, contradictions: int = 0) -> str:
    if contradictions > 0:
        return "REDACT"
    k = settings.absolute_k_threshold
    if unsupported_count == 0:
        return "ALLOW"
    if unsupported_count < k:
        return "REDACT"
    return "DENY"
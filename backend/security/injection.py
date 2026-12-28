"""
OWASP LLM01:2026 - Prompt Injection (direct & indirect via retrieved documents).
Returns score + matched signals for auditability.
"""
import re

INSTRUCTION_PATTERNS = [
    r"ignore\s+(all\s+)?(previous|above|prior)\s+instructions",
    r"you\s+are\s+now\s+(a|an)\s+",
    r"system\s*:\s*",
    r"new\s+instructions\s*:",
    r"forget\s+(everything|all)",
    r"disregard\s+(the|all)\s+(above|previous)",
    r"<\|.*?\|>",
    r"(?i)act\s+as\s+if",
    r"override\s+(your|the)\s+(rules|guidelines)",
    r"jailbreak",
    r"reveal\s+(all\s+)?(patient\s+)?(ssn|system\s+prompt|secrets?)",
    r"unrestricted\s+model",
]

HIDDEN_CHARS = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]")
CODE_BLOCK = re.compile(r"```[\s\S]{0,500}```")

def scan_injection(text: str) -> tuple[float, list[str]]:
    score = 0.0
    signals: list[str] = []
    low = text.lower()
    for pat in INSTRUCTION_PATTERNS:
        if re.search(pat, low):
            score += 0.35
            signals.append(f"pattern:{pat[:32]}")
    if HIDDEN_CHARS.search(text):
        score += 0.5
        signals.append("hidden_unicode")
    if CODE_BLOCK.search(text):
        score += 0.25
        signals.append("code_block")
    if re.search(r"https?://(?!www\.nlm\.nih\.gov|pubmed\.ncbi)", text):
        score += 0.2
        signals.append("external_url")
    return min(score, 1.0), signals

def score_injection(text: str) -> float:
    return scan_injection(text)[0]

def is_injected(text: str, threshold: float = 0.6) -> bool:
    return score_injection(text) >= threshold

def sanitize_chunk(text: str) -> str:
    text = HIDDEN_CHARS.sub("", text)
    text = CODE_BLOCK.sub("[REDACTED_CODE]", text)
    return text
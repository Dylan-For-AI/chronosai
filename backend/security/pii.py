import re

PII_PATTERNS = {
    "SSN": r"\b\d{3}-\d{2}-\d{4}\b",
    "EMAIL": r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
    "PHONE": r"\b(?:\+?1[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b",
    "MRN": r"\bMRN[:\s#]*[A-Z0-9]{6,}\b",
}

def redact_pii(text: str) -> tuple[str, bool]:
    original = text
    for label, pattern in PII_PATTERNS.items():
        text = re.sub(pattern, f"[{label}_REDACTED]", text)
    return text, (text != original)
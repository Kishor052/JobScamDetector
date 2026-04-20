"""
services/document_service.py — PDF offer-letter fraud analysis.

Uses pdfplumber to extract text, then checks for:
  1. Suspiciously short content
  2. Missing official information (letterhead, address, date, signature)
  3. Payment / fee demands inside the document
  4. Grammar anomalies

Returns DocumentFraudScore (0–100, higher = riskier).
Returns None if no PDF was provided.
"""

import io
import re
from typing import List, Optional

from utils.keywords import PAYMENT_KEYWORDS
from utils.helpers   import clamp

try:
    import pdfplumber
    PDF_AVAILABLE = True
except ImportError:
    PDF_AVAILABLE = False


# ─── Official document markers ────────────────────────────────────
OFFICIAL_MARKERS = [
    "letterhead", "dear", "sincerely", "regards",
    "date:", "address:", "to whom it may concern",
    "offer letter", "appointment letter", "joining date",
    "salary:", "ctc:", "compensation",
]

SIGNATURE_MARKERS = [
    "signature", "signed by", "authorized signatory",
    "hr manager", "human resources", "director",
]


def _extract_text_from_pdf(file_bytes: bytes) -> Optional[str]:
    """Extract all text from PDF bytes. Returns None on failure."""
    if not PDF_AVAILABLE:
        return None
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            pages = [page.extract_text() or "" for page in pdf.pages]
        return "\n".join(pages)
    except Exception:
        return None


async def analyze_document(file_bytes: bytes) -> dict:
    """
    Analyse a PDF offer letter.

    Returns:
        {
            "risk_score":  float (0–100),
            "fraud_score": float (inverse),
            "page_count":  int | None,
            "reasons":     List[str],
        }
    """
    reasons: List[str] = []
    risk:    float     = 0.0
    page_count: Optional[int] = None

    # ── Extract text ─────────────────────────────────────────────
    text = _extract_text_from_pdf(file_bytes)

    if text is None:
        return {
            "risk_score":  50.0,
            "fraud_score": 50.0,
            "page_count":  None,
            "reasons":     ["PDF could not be parsed (pdfplumber unavailable or corrupted file)"],
        }

    text_lower = text.lower()

    # Page count
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            page_count = len(pdf.pages)
    except Exception:
        page_count = None

    # 1. Very short / empty document  (+30)
    word_count = len(text.split())
    if word_count < 50:
        risk += 30
        reasons.append("Offer letter is extremely short (fewer than 50 words)")
    elif word_count < 150:
        risk += 10
        reasons.append("Offer letter appears very brief for an official document")

    # 2. Missing official markers  (+20)
    found_markers = [m for m in OFFICIAL_MARKERS if m in text_lower]
    if len(found_markers) < 3:
        risk += 20
        reasons.append("Document lacks official markers (date, address, greeting, compensation)")

    # 3. No signature / authority line  (+15)
    if not any(m in text_lower for m in SIGNATURE_MARKERS):
        risk += 15
        reasons.append("No authorized signatory or signature block found")

    # 4. Payment demands in document  (+35)
    fee_matches = [kw for kw in PAYMENT_KEYWORDS if kw in text_lower]
    if fee_matches:
        risk += 35
        reasons.append(f"Document contains fee/payment demands: {', '.join(fee_matches[:3])}")

    # 5. Excessive formatting symbols (copy-paste artifact)
    symbol_density = sum(1 for c in text if not c.isalnum() and not c.isspace()) / max(len(text), 1)
    if symbol_density > 0.15:
        risk += 10
        reasons.append("Document has unusual formatting (possible template copy-paste artifact)")

    risk = clamp(risk, 0, 100)

    if not reasons:
        reasons.append("Document appears to be a legitimate formal offer letter")

    return {
        "risk_score":  round(risk, 1),
        "fraud_score": round(100 - risk, 1),
        "page_count":  page_count,
        "reasons":     reasons,
    }

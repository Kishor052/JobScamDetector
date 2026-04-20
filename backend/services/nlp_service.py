"""
services/nlp_service.py — NLP text risk analysis.

Combines:
  1. Keyword/pattern matching (scam word lists)
  2. Salary pattern detection (unrealistic figures)
  3. Grammar anomaly heuristics (excessive punctuation, ALL-CAPS)
  4. Optional spaCy NER analysis
  5. Optional ML model prediction (if model.pkl exists)

Returns a TextRiskScore (0–100) and a list of human-readable reasons.
"""

import re
import os
from typing import Tuple, List
from pathlib import Path

from utils.keywords import ALL_SCAM_KEYWORDS, KEYWORD_EXPLANATIONS
from utils.helpers   import salary_mentions, clamp

# ─── spaCy (optional) ────────────────────────────────────────────

try:
    import spacy
    _nlp = spacy.load("en_core_web_sm")
    SPACY_AVAILABLE = True
except Exception:
    _nlp = None
    SPACY_AVAILABLE = False

# ─── scikit-learn ML model (optional) ────────────────────────────

_MODEL = None
_VECTORIZER = None

def _load_ml_model():
    global _MODEL, _VECTORIZER
    model_path = Path(__file__).parent.parent / "ml" / "model.pkl"
    vec_path   = Path(__file__).parent.parent / "ml" / "vectorizer.pkl"
    if model_path.exists() and vec_path.exists():
        try:
            import joblib
            _MODEL      = joblib.load(model_path)
            _VECTORIZER = joblib.load(vec_path)
            print("[OK] ML model loaded.")
        except Exception as e:
            print(f"[WARN] ML model failed to load: {e}")

_load_ml_model()


# ─── Salary threshold ─────────────────────────────────────────────
# Weekly salaries above this (USD) are considered unrealistic for entry-level.
UNREALISTIC_WEEKLY_USD = 2000


def _check_keywords(text_lower: str) -> Tuple[float, List[str]]:
    """Score based on scam keyword matches. Max contribution: 60 pts."""
    matched = []
    explanations = set()

    for kw in ALL_SCAM_KEYWORDS:
        if kw in text_lower:
            matched.append(kw)
            explanations.add(KEYWORD_EXPLANATIONS.get(kw, "Contains suspicious keyword"))

    # Each match adds points; capped at 60
    score = clamp(len(matched) * 12, 0, 60)
    return score, list(explanations)


def _check_salary(text: str) -> Tuple[float, List[str]]:
    """Flag suspiciously high salary mentions. Max contribution: 20 pts."""
    reasons: List[str] = []
    score = 0.0
    mentions = salary_mentions(text)

    for mention in mentions:
        # Extract numeric part
        nums = re.findall(r"[\d,]+", mention)
        if nums:
            try:
                amount = float(nums[0].replace(",", ""))
                # Normalise to weekly equivalent
                if "month" in mention.lower():
                    amount /= 4
                elif "day" in mention.lower():
                    amount *= 5
                elif "hour" in mention.lower():
                    amount *= 40
                elif "year" in mention.lower() or "annum" in mention.lower():
                    amount /= 52

                if amount > UNREALISTIC_WEEKLY_USD:
                    score = 20.0
                    reasons.append(
                        f"Unrealistically high salary mentioned (~${amount:,.0f}/week)"
                    )
                    break
            except ValueError:
                pass

    return score, reasons


def _check_grammar(text: str) -> Tuple[float, List[str]]:
    """Heuristic grammar anomaly score. Max contribution: 20 pts."""
    reasons: List[str] = []
    score = 0.0

    # Excessive exclamation marks
    excl = text.count("!")
    if excl >= 4:
        score += 8
        reasons.append("Excessive use of exclamation marks (high-pressure tone)")

    # ALL-CAPS words (excluding common abbreviations)
    caps_words = [w for w in text.split() if w.isupper() and len(w) > 3]
    if len(caps_words) >= 5:
        score += 7
        reasons.append("Many ALL-CAPS words detected (aggressive tone)")

    # Very short job description (suspicious)
    word_count = len(text.split())
    if word_count < 30:
        score += 5
        reasons.append("Job description is suspiciously short and vague")

    # Missing company / role specifics (no mentions of responsibilities)
    responsibility_words = ["responsible", "duties", "requirements", "qualifications",
                            "experience", "skills", "role", "position"]
    if not any(w in text.lower() for w in responsibility_words):
        score += 5
        reasons.append("Job description lacks specific role requirements")

    return clamp(score, 0, 20), reasons


def _ml_predict(text: str) -> Tuple[str, float]:
    """Run ML classifier if available. Returns (label, confidence)."""
    if _MODEL is None or _VECTORIZER is None:
        return "unknown", 0.0
    try:
        vec   = _VECTORIZER.transform([text])
        label = _MODEL.predict(vec)[0]
        proba = _MODEL.predict_proba(vec)[0]
        conf  = float(max(proba))
        return str(label), conf
    except Exception:
        return "unknown", 0.0


# ─── Public API ──────────────────────────────────────────────────

def analyze_text(job_description: str) -> dict:
    """
    Run full NLP analysis on a job description.

    Returns:
        {
            "score": float (0–100),       # higher = riskier
            "reasons": List[str],
            "ml_prediction": str,
            "ml_confidence": float,
        }
    """
    text       = job_description
    text_lower = text.lower()

    kw_score,   kw_reasons   = _check_keywords(text_lower)
    sal_score,  sal_reasons  = _check_salary(text)
    gram_score, gram_reasons = _check_grammar(text)

    total   = clamp(kw_score + sal_score + gram_score, 0, 100)
    reasons = kw_reasons + sal_reasons + gram_reasons

    ml_label, ml_conf = _ml_predict(text)
    # If ML says scam with high confidence, boost score
    if ml_label == "scam" and ml_conf > 0.75:
        total = clamp(total + 15, 0, 100)
        reasons.append(f"ML model classified as scam (confidence: {ml_conf:.0%})")

    if not reasons:
        reasons.append("No obvious scam signals detected in job description")

    return {
        "score":         round(total, 1),
        "reasons":       reasons,
        "ml_prediction": ml_label,
        "ml_confidence": round(ml_conf, 3),
    }

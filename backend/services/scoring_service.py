"""
services/scoring_service.py — Final weighted scam probability engine.

Weighted formula:
    Final Score = 0.35 × NLP Risk
                + 0.25 × Domain Risk
                + 0.25 × Company Risk
                + 0.15 × Document Risk   (or redistributed if no PDF)

Classification thresholds:
    0  – 29  → Legit
    30 – 69  → Suspicious
    70 – 100 → Scam
"""

from typing import Optional, List
from utils.helpers import clamp


WEIGHTS = {
    "nlp":      0.35,
    "domain":   0.25,
    "company":  0.25,
    "document": 0.15,
}

THRESHOLDS = {
    "legit":      (0,   30),
    "suspicious": (30,  70),
    "scam":       (70, 101),
}


def compute_final_score(
    nlp_risk:      float,
    domain_risk:   float,
    company_risk:  float,
    document_risk: Optional[float] = None,
) -> dict:
    """
    Combine individual risk scores into a final scam probability.

    Args:
        nlp_risk:      0–100 (higher = riskier text)
        domain_risk:   0–100 (higher = riskier domain)
        company_risk:  0–100 (higher = riskier company)
        document_risk: 0–100 or None (no PDF uploaded)

    Returns:
        {
            "final_score":    float,
            "classification": str,
            "weights_used":   dict,
        }
    """
    if document_risk is None:
        # Redistribute document weight proportionally
        total = WEIGHTS["nlp"] + WEIGHTS["domain"] + WEIGHTS["company"]
        w_nlp     = WEIGHTS["nlp"]     / total
        w_domain  = WEIGHTS["domain"]  / total
        w_company = WEIGHTS["company"] / total
        w_doc     = 0.0
        doc_risk  = 0.0
    else:
        w_nlp     = WEIGHTS["nlp"]
        w_domain  = WEIGHTS["domain"]
        w_company = WEIGHTS["company"]
        w_doc     = WEIGHTS["document"]
        doc_risk  = document_risk

    final = (
        w_nlp     * nlp_risk
        + w_domain  * domain_risk
        + w_company * company_risk
        + w_doc     * doc_risk
    )
    final = round(clamp(final, 0, 100), 1)

    # Classify
    if final < 30:
        classification = "Legit"
    elif final < 70:
        classification = "Suspicious"
    else:
        classification = "Scam"

    return {
        "final_score":  final,
        "classification": classification,
        "weights_used": {
            "nlp":      round(w_nlp, 3),
            "domain":   round(w_domain, 3),
            "company":  round(w_company, 3),
            "document": round(w_doc, 3),
        },
    }


def build_summary_reasons(
    nlp_reasons:      List[str],
    domain_reasons:   List[str],
    company_reasons:  List[str],
    document_reasons: Optional[List[str]],
    classification:   str,
) -> List[str]:
    """
    Aggregate the top reasons from all subsystems into a clean summary list.
    Limits to the most impactful reasons to avoid overwhelming the user.
    """
    all_reasons: List[str] = []

    # Label each reason with its source
    for r in nlp_reasons[:3]:
        all_reasons.append(f"[Text Analysis] {r}")
    for r in domain_reasons[:2]:
        all_reasons.append(f"[Email Domain] {r}")
    for r in company_reasons[:2]:
        all_reasons.append(f"[Company Check] {r}")
    if document_reasons:
        for r in document_reasons[:2]:
            all_reasons.append(f"[Document] {r}")

    # Add a final summary line
    if classification == "Legit":
        all_reasons.append("✅ Overall assessment: This job posting appears legitimate.")
    elif classification == "Suspicious":
        all_reasons.append("⚠️ Overall assessment: Exercise caution before proceeding.")
    else:
        all_reasons.append("🚨 Overall assessment: HIGH probability of a job scam. Do not engage.")

    return all_reasons

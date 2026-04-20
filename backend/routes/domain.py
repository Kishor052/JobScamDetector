"""
routes/domain.py — POST /api/check-domain

Standalone endpoint for checking an email domain's trust score.
"""

from fastapi import APIRouter
from models.schemas import DomainCheckRequest, DomainCheckResponse
from services import domain_service

router = APIRouter()


@router.post("/check-domain", response_model=DomainCheckResponse)
async def check_domain(body: DomainCheckRequest):
    """
    Analyse an email domain for trustworthiness.

    Returns domain age, free-provider flag, and trust score.
    """
    result = await domain_service.analyze_domain(body.email)
    return DomainCheckResponse(
        domain=          result["domain"],
        trust_score=     result["trust_score"],
        is_free=         result["is_free"],
        domain_age_days= result["domain_age_days"],
        reasons=         result["reasons"],
    )

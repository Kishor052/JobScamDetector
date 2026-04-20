"""
routes/company.py — POST /api/verify-company

Standalone endpoint for verifying a company's online presence.
"""

from fastapi import APIRouter
from models.schemas import CompanyVerifyRequest, CompanyVerifyResponse
from services import company_service

router = APIRouter()


@router.post("/verify-company", response_model=CompanyVerifyResponse)
async def verify_company(body: CompanyVerifyRequest):
    """
    Verify a company's online presence and authenticity.

    Returns a reachability flag, authenticity score, and explanations.
    """
    result = await company_service.verify_company(body.company_name, body.email or "")
    return CompanyVerifyResponse(
        company_name=       result["company_name"],
        authenticity_score= result["authenticity_score"],
        website_reachable=  result["website_reachable"],
        reasons=            result["reasons"],
    )

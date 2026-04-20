"""
models/schemas.py — Pydantic request and response schemas.
All API input validation and output shapes are defined here.
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from enum import Enum


# ─── Enums ───────────────────────────────────────────────────────

class Classification(str, Enum):
    LEGIT       = "Legit"
    SUSPICIOUS  = "Suspicious"
    SCAM        = "Scam"


# ─── Sub-scores (returned inside the full result) ─────────────────

class SubScore(BaseModel):
    score:   float = Field(..., ge=0, le=100, description="Score 0–100")
    reasons: List[str]


# ─── Request schemas ─────────────────────────────────────────────

class AnalyzeJobRequest(BaseModel):
    job_description: str  = Field(..., min_length=20, description="Full job description text")
    company_name:    str  = Field(..., min_length=2,  description="Name of the hiring company")
    email:           str  = Field(...,                description="Recruiter / contact email")
    # PDF is handled as UploadFile in the route — not in this schema

    class Config:
        json_schema_extra = {
            "example": {
                "job_description": "Urgent hiring! Work from home. $5000/week. Send registration fee of $50 to get started.",
                "company_name":    "GlobalHire Solutions",
                "email":           "hr@globalhiresolutions123.com",
            }
        }


class DomainCheckRequest(BaseModel):
    email: str = Field(..., description="Email address whose domain will be analysed")


class CompanyVerifyRequest(BaseModel):
    company_name: str = Field(..., min_length=2, description="Company name to verify")
    email:        Optional[str] = None


class ReportScamRequest(BaseModel):
    company_name:    Optional[str] = None
    email:           Optional[str] = None
    job_description: Optional[str] = None
    reporter_note:   Optional[str] = None


# ─── Response schemas ────────────────────────────────────────────

class AnalyzeJobResponse(BaseModel):
    final_score:      float          = Field(..., ge=0, le=100)
    classification:   Classification
    nlp_score:        SubScore
    domain_score:     SubScore
    company_score:    SubScore
    document_score:   Optional[SubScore] = None
    ml_prediction:    Optional[str]      = None   # "scam" | "legit"
    ml_confidence:    Optional[float]    = None
    summary_reasons:  List[str]


class DomainCheckResponse(BaseModel):
    domain:       str
    trust_score:  float
    is_free:      bool
    domain_age_days: Optional[int] = None
    reasons:      List[str]


class CompanyVerifyResponse(BaseModel):
    company_name:        str
    authenticity_score:  float
    website_reachable:   bool
    reasons:             List[str]

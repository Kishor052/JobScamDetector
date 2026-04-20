"""
routes/analyze.py — POST /api/analyze-job

The main endpoint. Accepts job description, company name, email,
and an optional PDF file. Orchestrates all sub-services, computes
the final score, optionally saves to MongoDB, and returns the full result.
"""

import json
from fastapi import APIRouter, UploadFile, File, Form, Request, HTTPException

from services import nlp_service, domain_service, company_service, document_service, scoring_service
from models.schemas import AnalyzeJobResponse, SubScore, Classification
from models.db_models import make_analysis_doc

router = APIRouter()


@router.post("/analyze-job", response_model=AnalyzeJobResponse)
async def analyze_job(
    request:         Request,
    job_description: str        = Form(...),
    company_name:    str        = Form(...),
    email:           str        = Form(...),
    offer_letter:    UploadFile = File(None),
):
    """
    Analyze a job posting for scam indicators.

    **Form fields:**
    - `job_description` — Full job description text
    - `company_name`    — Hiring company name
    - `email`           — Recruiter / contact email
    - `offer_letter`    — (optional) PDF offer letter

    Returns a complete analysis with individual sub-scores and explanations.
    """
    # ── 1. NLP Analysis ──────────────────────────────────────────
    nlp_result = nlp_service.analyze_text(job_description)

    # ── 2. Domain Analysis ───────────────────────────────────────
    domain_result = await domain_service.analyze_domain(email, company_name)

    # ── 3. Company Analysis ──────────────────────────────────────
    company_result = await company_service.verify_company(company_name, email)

    # ── 4. Document Analysis (if PDF uploaded) ───────────────────
    doc_result = None
    if offer_letter and offer_letter.filename:
        if not offer_letter.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files are accepted for offer letters.")
        file_bytes = await offer_letter.read()
        doc_result = await document_service.analyze_document(file_bytes)

    # ── 5. Final Score ───────────────────────────────────────────
    doc_risk = doc_result["risk_score"] if doc_result else None
    score_result = scoring_service.compute_final_score(
        nlp_risk=     nlp_result["score"],
        domain_risk=  domain_result["risk_score"],
        company_risk= company_result["risk_score"],
        document_risk=doc_risk,
    )

    summary = scoring_service.build_summary_reasons(
        nlp_reasons=     nlp_result["reasons"],
        domain_reasons=  domain_result["reasons"],
        company_reasons= company_result["reasons"],
        document_reasons=doc_result["reasons"] if doc_result else None,
        classification=  score_result["classification"],
    )

    # ── 6. Persist to MongoDB (best-effort) ──────────────────────
    db = getattr(request.app.state, "db", None)
    if db is not None:
        try:
            doc = make_analysis_doc(
                request_data={
                    "job_description": job_description[:500],  # truncate for storage
                    "company_name":    company_name,
                    "email":           email,
                },
                result={
                    "final_score":    score_result["final_score"],
                    "classification": score_result["classification"],
                },
            )
            await db["analyses"].insert_one(doc)
        except Exception:
            pass  # Never block the response due to DB issues

    # ── 7. Build response ────────────────────────────────────────
    return AnalyzeJobResponse(
        final_score=    score_result["final_score"],
        classification= Classification(score_result["classification"]),
        nlp_score=      SubScore(score=nlp_result["score"],            reasons=nlp_result["reasons"]),
        domain_score=   SubScore(score=domain_result["risk_score"],    reasons=domain_result["reasons"]),
        company_score=  SubScore(score=company_result["risk_score"],   reasons=company_result["reasons"]),
        document_score= SubScore(score=doc_result["risk_score"],       reasons=doc_result["reasons"]) if doc_result else None,
        ml_prediction=  nlp_result.get("ml_prediction"),
        ml_confidence=  nlp_result.get("ml_confidence"),
        summary_reasons=summary,
    )


@router.post("/report-scam")
async def report_scam(request: Request, body: dict):
    """Allow users to crowd-report a known scam."""
    from models.db_models import make_scam_report_doc
    db = getattr(request.app.state, "db", None)
    if db is not None:
        try:
            doc = make_scam_report_doc(
                company_name=body.get("company_name"),
                email=       body.get("email"),
                note=        body.get("note"),
            )
            await db["scam_reports"].insert_one(doc)
        except Exception:
            pass
    return {"status": "ok", "message": "Scam report submitted. Thank you!"}


@router.get("/history")
async def get_history(request: Request, limit: int = 20):
    """Return recent analysis history from MongoDB."""
    db = getattr(request.app.state, "db", None)
    if db is None:
        return {"history": [], "message": "Database not connected."}
    cursor = db["analyses"].find({}, {"_id": 0}).sort("created_at", -1).limit(limit)
    history = await cursor.to_list(length=limit)
    return {"history": history}

"""
models/db_models.py — MongoDB document shapes (for reference / Motor inserts).
These are plain dicts / TypedDicts — Motor works with raw dicts.
"""

from datetime import datetime
from typing import Optional, List


def make_analysis_doc(
    request_data: dict,
    result: dict,
    ip: Optional[str] = None,
) -> dict:
    """Build a MongoDB document for a completed analysis."""
    return {
        "created_at":    datetime.utcnow(),
        "ip_address":    ip,
        "input":         request_data,
        "result":        result,
    }


def make_scam_report_doc(
    company_name: Optional[str],
    email:        Optional[str],
    note:         Optional[str],
) -> dict:
    """Build a MongoDB document for a user-submitted scam report."""
    return {
        "created_at":   datetime.utcnow(),
        "company_name": company_name,
        "email":        email,
        "note":         note,
        "verified":     False,
    }

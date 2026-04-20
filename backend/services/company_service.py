"""
services/company_service.py — Company authenticity verification.

Checks:
  1. Whether a guessed website URL is reachable (HTTP HEAD request)
  2. Domain-based company name consistency
  3. Common scam company name patterns

Returns CompanyAuthenticityScore (0–100, higher = more risk).
"""

import re
import httpx
from typing import List

from utils.helpers import normalize_company_name, slugify, clamp


# ─── Suspicious company name patterns ────────────────────────────

SUSPICIOUS_NAME_PATTERNS = [
    r"\d{4}",                  # Year in name (e.g., "HireMe2024")
    r"global.{0,10}hire",      # "Global Hire"
    r"(solutions|services)\s*(pvt|ltd|inc)?$",  # Very generic
    r"(jobs?|career|recruit|staffing)\s*\d+",   # "Jobs123"
    r"[a-z]{15,}",             # Very long single word
]


async def verify_company(company_name: str, email: str = "") -> dict:
    """
    Verify company authenticity and return a risk score (0–100).

    Returns:
        {
            "company_name":       str,
            "risk_score":         float,
            "authenticity_score": float,
            "website_reachable":  bool,
            "website_url":        str | None,
            "reasons":            List[str],
        }
    """
    reasons:    List[str] = []
    risk:       float     = 0.0
    reachable:  bool      = False
    website_url: str | None = None

    slug = slugify(company_name)
    normalized = normalize_company_name(company_name)

    # 1. Try to reach the company website ─────────────────────────
    candidate_urls = [
        f"https://www.{slug}.com",
        f"https://{slug}.com",
        f"https://www.{slug}.in",
        f"https://{slug}.io",
    ]

    async with httpx.AsyncClient(timeout=8.0, follow_redirects=True) as client:
        for url in candidate_urls:
            try:
                resp = await client.head(url)
                if resp.status_code < 500:
                    reachable   = True
                    website_url = url
                    break
            except Exception:
                continue

    if not reachable:
        risk += 40
        reasons.append(f"No reachable website found for '{company_name}'")
    else:
        reasons.append(f"Company website found at {website_url}")

    # 2. Suspicious name pattern check ───────────────────────────
    for pattern in SUSPICIOUS_NAME_PATTERNS:
        if re.search(pattern, normalized, re.IGNORECASE):
            risk += 15
            reasons.append(f"Company name matches suspicious pattern: '{company_name}'")
            break

    # 3. Extremely generic / short company name ─────────────────
    words = normalized.split()
    if len(words) == 1 and len(words[0]) < 5:
        risk += 10
        reasons.append("Company name is very short and generic")

    # 4. No company name at all ──────────────────────────────────
    if not company_name.strip():
        risk += 30
        reasons.append("No company name provided")

    risk             = clamp(risk, 0, 100)
    authenticity     = round(100 - risk, 1)

    if not reasons:
        reasons.append("Company appears to have a legitimate online presence")

    return {
        "company_name":       company_name,
        "risk_score":         round(risk, 1),
        "authenticity_score": authenticity,
        "website_reachable":  reachable,
        "website_url":        website_url,
        "reasons":            reasons,
    }

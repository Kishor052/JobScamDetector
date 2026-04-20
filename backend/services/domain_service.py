"""
services/domain_service.py — Email domain trust analysis.

Checks:
  1. Whether the domain belongs to a free email provider
  2. Domain age via WHOIS
  3. Domain–company name mismatch heuristic

Returns DomainTrustScore (0–100, higher = more trustworthy)
and a risk score (0–100, higher = riskier) for the scoring engine.
"""

import re
import asyncio
from typing import Optional, Tuple, List
from datetime import datetime, timezone

from utils.free_domains import FREE_EMAIL_DOMAINS
from utils.helpers       import extract_domain, normalize_company_name, clamp

# ─── WHOIS (optional) ────────────────────────────────────────────

try:
    import whois as whois_lib
    WHOIS_AVAILABLE = True
except ImportError:
    WHOIS_AVAILABLE = False


# ─── Helpers ─────────────────────────────────────────────────────

def _get_domain_age_days(domain: str) -> Optional[int]:
    """
    Query WHOIS and return domain age in days.
    Returns None on failure.
    """
    if not WHOIS_AVAILABLE:
        return None
    try:
        info = whois_lib.whois(domain)
        created = info.creation_date
        if isinstance(created, list):
            created = created[0]
        if created is None:
            return None
        # Normalise timezone
        if created.tzinfo is None:
            created = created.replace(tzinfo=timezone.utc)
        delta = datetime.now(timezone.utc) - created
        return delta.days
    except Exception:
        return None


def _is_free_provider(domain: str) -> bool:
    return domain.lower() in FREE_EMAIL_DOMAINS


def _domain_looks_random(domain: str) -> bool:
    """
    Heuristic: domains with many digits or very long random-looking
    hostnames are suspicious (e.g., 'xk92mhire2024.com').
    """
    hostname = domain.split(".")[0]
    digit_ratio = sum(c.isdigit() for c in hostname) / max(len(hostname), 1)
    return digit_ratio > 0.3 or len(hostname) > 25


def _company_domain_mismatch(company_name: str, domain: str) -> bool:
    """
    Check whether the company name has *any* overlap with the email domain.
    Returns True (mismatch) if no significant word from the company name
    appears in the domain.
    """
    name_words = set(normalize_company_name(company_name).split())
    # Remove very common words
    stop = {"the", "a", "an", "and", "of", "for", "in", "inc", "ltd", "pvt"}
    significant = name_words - stop
    domain_lower = domain.lower()
    return not any(w in domain_lower for w in significant if len(w) > 2)


# ─── Public API ──────────────────────────────────────────────────

async def analyze_domain(email: str, company_name: str = "") -> dict:
    """
    Analyse the email domain and return a risk score (0–100).

    Returns:
        {
            "domain":         str,
            "risk_score":     float,   # 0=safe, 100=very risky
            "trust_score":    float,   # inverse of risk_score
            "is_free":        bool,
            "domain_age_days": int | None,
            "reasons":        List[str],
        }
    """
    domain  = extract_domain(email) or email
    reasons: List[str] = []
    risk    = 0.0

    # 1. Free email provider check  (+ 40 pts risk)
    is_free = _is_free_provider(domain)
    if is_free:
        risk += 40
        reasons.append(f"Email uses a free provider ({domain}) instead of a corporate domain")

    # 2. WHOIS domain age  (run in executor to avoid blocking async loop)
    age_days: Optional[int] = await asyncio.get_event_loop().run_in_executor(
        None, _get_domain_age_days, domain
    )

    if age_days is None:
        risk += 10
        reasons.append("Could not determine domain age (WHOIS lookup failed)")
    elif age_days < 30:
        risk += 35
        reasons.append(f"Domain is very new ({age_days} days old) — high scam risk")
    elif age_days < 180:
        risk += 20
        reasons.append(f"Domain is relatively new ({age_days} days old)")
    elif age_days < 365:
        risk += 5
        reasons.append(f"Domain is less than 1 year old ({age_days} days)")
    # Domains older than 1 year get no age penalty

    # 3. Random-looking domain  (+ 15 pts risk)
    if _domain_looks_random(domain):
        risk += 15
        reasons.append("Domain name appears randomly generated")

    # 4. Company–domain mismatch  (+ 20 pts risk)
    if company_name and not is_free:
        if _company_domain_mismatch(company_name, domain):
            risk += 20
            reasons.append(
                f"Email domain '{domain}' doesn't match company name '{company_name}'"
            )

    risk        = clamp(risk, 0, 100)
    trust_score = round(100 - risk, 1)

    if not reasons:
        reasons.append("Email domain appears legitimate and established")

    return {
        "domain":          domain,
        "risk_score":      round(risk, 1),
        "trust_score":     trust_score,
        "is_free":         is_free,
        "domain_age_days": age_days,
        "reasons":         reasons,
    }

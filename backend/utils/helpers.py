"""
utils/helpers.py — Shared utility functions used across services.
"""

import re
from typing import Optional


def extract_domain(email: str) -> Optional[str]:
    """
    Return the domain part of an email address.
    e.g. 'hr@company.com' → 'company.com'
    Returns None if the email is malformed.
    """
    email = email.strip().lower()
    match = re.match(r"^[^@]+@([^@]+\.[^@]+)$", email)
    return match.group(1) if match else None


def clamp(value: float, lo: float = 0.0, hi: float = 100.0) -> float:
    """Clamp a float to [lo, hi]."""
    return max(lo, min(hi, value))


def normalize_company_name(name: str) -> str:
    """
    Strip common corporate suffixes and clean whitespace
    for better search matching.
    e.g. 'Acme Corp. Ltd.' → 'acme corp'
    """
    name = name.lower().strip()
    for suffix in ["pvt. ltd.", "pvt ltd", "ltd.", "ltd", "llc", "inc.", "inc",
                   "corp.", "corp", "co.", "co", "gmbh", "s.a.", "plc"]:
        name = name.replace(suffix, "")
    # Remove extra whitespace
    name = re.sub(r"\s+", " ", name).strip()
    return name


def slugify(text: str) -> str:
    """Convert a company name to a slug suitable for URL guessing."""
    text = normalize_company_name(text)
    return re.sub(r"[^a-z0-9]+", "", text.replace(" ", ""))


def salary_mentions(text: str) -> list[str]:
    """
    Extract all salary-pattern mentions from text.
    Looks for patterns like '$5000', '₹50,000', '5000/week', etc.
    """
    pattern = r"[\$₹€£]?\s?\d[\d,\.]*\s?(?:per|/)\s?(?:week|month|day|hour|annum|year)"
    return re.findall(pattern, text, re.IGNORECASE)

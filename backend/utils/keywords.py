"""
utils/keywords.py — Curated scam keyword / pattern lists.

Organised into categories so the NLP service can generate
specific, human-readable explanations per category.
"""

# Payment / fee demands
PAYMENT_KEYWORDS = [
    "registration fee", "processing fee", "training fee", "security deposit",
    "upfront payment", "advance payment", "pay to apply", "starter kit fee",
    "pay for materials", "equipment fee", "administrative fee", "courier fee",
    "agent fee", "placement fee", "application fee",
]

# Unrealistic earnings
EARNINGS_KEYWORDS = [
    "earn $5000 weekly", "earn $10000 per week", "unlimited earning",
    "make money fast", "get rich quick", "passive income guaranteed",
    "earn up to $500 a day", "earn 50000 per month", "guaranteed income",
    "no experience needed earn", "instant earnings",
]

# Urgency / pressure tactics
URGENCY_KEYWORDS = [
    "urgent hiring", "immediate joining", "apply now limited seats",
    "only 5 positions left", "hurry", "act now", "don't miss this opportunity",
    "very urgent", "hiring immediately", "last chance",
]

# Vague / suspicious role descriptions
VAGUE_KEYWORDS = [
    "work from home easy money", "be your own boss", "flexible hours unlimited pay",
    "no qualification required", "anyone can do this", "simple tasks",
    "data entry high pay", "typing job", "copy paste job",
    "home-based job online form fill",
]

# Personal data harvesting
DATA_KEYWORDS = [
    "send your bank details", "provide your ssn", "social security number",
    "passport copy required", "id card copy required", "send aadhar",
    "send pan card", "wire transfer", "western union", "bitcoin payment",
    "cryptocurrency payment",
]

# Suspicious contact channels
CONTACT_KEYWORDS = [
    "whatsapp only", "telegram only", "contact via whatsapp",
    "no official email", "gmail only", "yahoo only",
]

# All categories merged for quick full-text scan
ALL_SCAM_KEYWORDS: list[str] = (
    PAYMENT_KEYWORDS
    + EARNINGS_KEYWORDS
    + URGENCY_KEYWORDS
    + VAGUE_KEYWORDS
    + DATA_KEYWORDS
    + CONTACT_KEYWORDS
)

# Map keyword → human-readable explanation
KEYWORD_EXPLANATIONS: dict[str, str] = {
    **{k: "Asks for upfront payment or fees"       for k in PAYMENT_KEYWORDS},
    **{k: "Promises unrealistic earnings"          for k in EARNINGS_KEYWORDS},
    **{k: "Uses high-pressure urgency tactics"     for k in URGENCY_KEYWORDS},
    **{k: "Vague role with suspicious promises"    for k in VAGUE_KEYWORDS},
    **{k: "Requests sensitive personal/bank data"  for k in DATA_KEYWORDS},
    **{k: "Avoids official communication channels" for k in CONTACT_KEYWORDS},
}

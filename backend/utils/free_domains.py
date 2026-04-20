"""
utils/free_domains.py — Known free / consumer email providers.

The domain_service uses this list to flag addresses that
don't match a corporate domain pattern.
"""

FREE_EMAIL_DOMAINS: set[str] = {
    # Google
    "gmail.com", "googlemail.com",
    # Microsoft
    "hotmail.com", "outlook.com", "live.com", "msn.com", "hotmail.co.uk",
    "hotmail.in", "live.in",
    # Yahoo
    "yahoo.com", "yahoo.co.in", "yahoo.co.uk", "ymail.com",
    # Apple
    "icloud.com", "me.com", "mac.com",
    # Others
    "aol.com", "aim.com", "protonmail.com", "proton.me",
    "tutanota.com", "zoho.com", "rediffmail.com",
    "mail.com", "inbox.com", "fastmail.com", "hushmail.com",
    "mailfence.com", "dispostable.com", "guerrillamail.com",
    "tempmail.com", "throwam.com", "yopmail.com",
}

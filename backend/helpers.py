"""
Helper functions for Fulfra Backend
Input sanitization helpers - NO PROJECT IMPORTS
"""
import re
import bleach
from fastapi import HTTPException


# UUID validation regex
UUID_REGEX = re.compile(r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$', re.IGNORECASE)


def validate_uuid(value: str, field_name: str = "id") -> str:
    """UUID format doğrulama"""
    if not value or not UUID_REGEX.match(value):
        raise HTTPException(status_code=400, detail=f"Invalid {field_name} format")
    return value


def sanitize_string(value: str) -> str:
    """Tehlikeli HTML tag'larını temizle, metin karakterlerini koru"""
    if value is None:
        return None
    # strip=True ile tag'lar kaldırılır, içerik kalır
    # tags=[] ve attributes={} ile hiçbir HTML tag'ına izin verilmez
    cleaned = bleach.clean(value.strip(), tags=[], attributes={}, strip=True)
    # bleach & karakterini &amp; yapıyor, geri çevir
    cleaned = cleaned.replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>').replace('&quot;', '"').replace('&#39;', "'")
    cleaned = re.sub(r'\s+', ' ', cleaned)
    return cleaned


def sanitize_query_param(value: str) -> str:
    """Query parametrelerinden MongoDB operatörlerini temizle"""
    if value is None:
        return None
    if isinstance(value, str) and value.startswith('$'):
        raise HTTPException(status_code=400, detail="Invalid query parameter")
    return value


def mask_iban(iban: str) -> str:
    """Mask IBAN for list views: DE89****4567"""
    if not iban or len(iban) < 8:
        return iban
    # Keep first 4 chars (country + check digits) and last 4 chars
    return f"{iban[:4]}****{iban[-4:]}"


def mask_tax_id(tax_id: str) -> str:
    """Mask tax ID for list views: ****1234"""
    if not tax_id or len(tax_id) < 4:
        return tax_id
    # Keep only last 4 chars
    return f"****{tax_id[-4:]}"


def mask_phone(phone: str) -> str:
    """Mask phone number for list views: +49****5678"""
    if not phone or len(phone) < 6:
        return phone
    # Keep first 3 and last 4 chars
    return f"{phone[:3]}****{phone[-4:]}"


def mask_email(email: str) -> str:
    """Mask email for list views: t***@example.com"""
    if not email or '@' not in email:
        return email
    local, domain = email.split('@', 1)
    if len(local) <= 1:
        return f"*@{domain}"
    return f"{local[0]}***@{domain}"


def mask_address(address: str) -> str:
    """Mask address for list views: Muster*** 12"""
    if not address or len(address) < 5:
        return address
    # Keep first 6 chars and last 3 chars
    return f"{address[:6]}***{address[-3:]}"

"""
Authentication helpers for ReRoute Backend
verify_user, verify_admin — Supabase Auth + offline JWT validation.

Imports from: config (SUPABASE_URL, SUPABASE_SERVICE_KEY, SUPABASE_JWT_SECRET)

NOTE: This is the standalone ReRoute version. The shipment/invoice number
generators from the original FulFra monolith (which depended on MongoDB)
have been removed — the Returns module does not need them.
"""
import httpx
import jwt
from fastapi import HTTPException, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from config import SUPABASE_URL, SUPABASE_SERVICE_KEY, SUPABASE_JWT_SECRET

security_scheme = HTTPBearer(auto_error=False)


async def verify_user(credentials: HTTPAuthorizationCredentials = Security(security_scheme)):
    """Verify any authenticated user via offline JWT validation."""
    if not credentials:
        raise HTTPException(status_code=401, detail="Authorization header required")

    token = credentials.credentials

    # Try offline JWT validation first
    if SUPABASE_JWT_SECRET:
        try:
            payload = jwt.decode(
                token,
                SUPABASE_JWT_SECRET,
                algorithms=["HS256"],
                audience="authenticated"
            )
            return {
                "id": payload.get("sub"),
                "email": payload.get("email", ""),
                "role": payload.get("role", ""),
                "app_metadata": payload.get("app_metadata", {}),
                "user_metadata": payload.get("user_metadata", {}),
            }
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token expired")
        except jwt.InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid token")

    # Fallback: if no JWT secret is configured, ask Supabase API (dev only)
    if not SUPABASE_URL or not SUPABASE_SERVICE_KEY:
        raise HTTPException(status_code=503, detail="Auth service not configured")
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers={"Authorization": f"Bearer {token}", "apikey": SUPABASE_SERVICE_KEY}
        )
    if resp.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return resp.json()


async def verify_admin(credentials: HTTPAuthorizationCredentials = Security(security_scheme)):
    """Verify admin authentication via offline JWT + role check."""
    user_data = await verify_user(credentials)

    user_role = user_data.get("role", "")
    app_role = user_data.get("app_metadata", {}).get("role", "")

    if user_role != "admin" and app_role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")

    return user_data

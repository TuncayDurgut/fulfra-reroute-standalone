"""
Middleware for Fulfra Backend
Rate limiting middleware and Security Headers - NO PROJECT IMPORTS
"""
import time
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from fastapi.responses import JSONResponse


class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Advanced Rate Limiting Middleware:
    - Login: max 5 attempts / 15 minutes / IP
    - Register: max 3 attempts / hour / IP  
    - Contact: max 5 requests / minute / IP
    - API: max 100 requests / minute / user
    - Admin: max 30 requests / minute / IP
    """
    def __init__(self, app, public_rpm: int = 100, contact_rpm: int = 5, admin_rpm: int = 30):
        super().__init__(app)
        self.public_rpm = public_rpm
        self.contact_rpm = contact_rpm
        self.admin_rpm = admin_rpm
        self.requests = {}
        # Separate tracking for auth endpoints
        self.login_attempts = {}  # {ip: [(timestamp, path), ...]}
        self.register_attempts = {}

    def _cleanup_old_requests(self, storage: dict, ip: str, window_seconds: int):
        """Remove requests older than window"""
        now = time.time()
        if ip in storage:
            storage[ip] = [ts for ts in storage[ip] if now - ts < window_seconds]
        else:
            storage[ip] = []

    async def dispatch(self, request: Request, call_next):
        client_ip = request.headers.get("CF-Connecting-IP",
                    request.headers.get("X-Forwarded-For", request.client.host)).split(",")[0].strip()
        now = time.time()
        path = request.url.path
        method = request.method

        # General request cleanup (60 second window)
        if client_ip in self.requests:
            self.requests[client_ip] = [
                (ts, p) for ts, p in self.requests[client_ip] if now - ts < 60
            ]
        else:
            self.requests[client_ip] = []

        # --- LOGIN RATE LIMIT: 5 attempts / 15 minutes ---
        if "/auth/login" in path and method == "POST":
            self._cleanup_old_requests(self.login_attempts, client_ip, 900)  # 15 min
            if len(self.login_attempts.get(client_ip, [])) >= 5:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many login attempts. Please try again in 15 minutes."},
                    headers={"Retry-After": "900"}
                )
            self.login_attempts.setdefault(client_ip, []).append(now)

        # --- REGISTER RATE LIMIT: 3 attempts / hour ---
        if "/auth/register" in path and method == "POST":
            self._cleanup_old_requests(self.register_attempts, client_ip, 3600)  # 1 hour
            if len(self.register_attempts.get(client_ip, [])) >= 3:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many registration attempts. Please try again in 1 hour."},
                    headers={"Retry-After": "3600"}
                )
            self.register_attempts.setdefault(client_ip, []).append(now)

        # --- CONTACT FORM: 5 requests / minute ---
        if path == "/api/contact" and method == "POST":
            contact_count = sum(1 for ts, p in self.requests[client_ip] if p == "/api/contact")
            if contact_count >= self.contact_rpm:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many requests. Please try again later."},
                    headers={"Retry-After": "60"}
                )

        # --- TRACKING: 30 requests / minute ---
        if "/shipments/track" in path or "/tracking" in path:
            tracking_count = sum(1 for ts, p in self.requests[client_ip] if "track" in p.lower())
            if tracking_count >= 30:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many tracking requests. Please try again later."},
                    headers={"Retry-After": "60"}
                )

        # --- AUTH ENDPOINTS: 10 requests / minute ---
        if "/auth/" in path and method == "POST" and "/login" not in path and "/register" not in path:
            auth_count = sum(1 for ts, p in self.requests[client_ip] if "/auth/" in p)
            if auth_count >= 10:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Too many auth requests. Please try again later."},
                    headers={"Retry-After": "60"}
                )

        # --- ADMIN ENDPOINTS: 30 requests / minute ---
        if path.startswith("/api/admin"):
            admin_count = sum(1 for ts, p in self.requests[client_ip] if "/admin" in p)
            if admin_count >= self.admin_rpm:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Admin rate limit exceeded."},
                    headers={"Retry-After": "60"}
                )

        # --- PUBLIC API: 100 requests / minute ---
        elif path.startswith("/api/"):
            public_count = len(self.requests[client_ip])
            if public_count >= self.public_rpm:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Rate limit exceeded. Please slow down."},
                    headers={"Retry-After": "60"}
                )

        self.requests[client_ip].append((now, path))

        # Memory cleanup: remove empty IPs (every 1000 requests)
        if len(self.requests) > 1000:
            empty_ips = [ip for ip, reqs in self.requests.items() if not reqs]
            for ip in empty_ips:
                del self.requests[ip]
        
        # Cleanup old auth tracking
        if len(self.login_attempts) > 500:
            old_ips = [ip for ip, times in self.login_attempts.items() 
                       if not times or now - max(times) > 900]
            for ip in old_ips:
                del self.login_attempts[ip]

        response = await call_next(request)
        return response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        # Content Security Policy - allows necessary resources while blocking XSS
        response.headers["Content-Security-Policy"] = (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://unpkg.com; "
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; "
            "font-src 'self' https://fonts.gstatic.com data:; "
            "img-src 'self' data: https: blob:; "
            "connect-src 'self' https://*.supabase.co https://*.supabase.in wss://*.supabase.co https://openplzapi.org; "
            "frame-ancestors 'none'; "
            "base-uri 'self'; "
            "form-action 'self';"
        )
        return response

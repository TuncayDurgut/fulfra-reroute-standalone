"""
ReRoute Backend - Main Application
Standalone FastAPI app for the ReRoute Returns Module.

Mounts only the Returns and AI classification routers.
Data is stored in Supabase (PostgreSQL); no MongoDB dependency.
"""
import os
from fastapi import FastAPI, APIRouter
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware
import logging

from config import CORS_ORIGINS
from middleware import RateLimitMiddleware, SecurityHeadersMiddleware

# Import ReRoute route modules
from routes import returns, ai_classify

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Environment
ENV = os.environ.get('ENV', 'development')

# Create the main app
app = FastAPI(
    title="ReRoute API",
    description="ReRoute — E-Commerce Returns Management Module",
    version="1.0.0"
)


# Production Error Handlers
@app.exception_handler(Exception)
async def generic_exception_handler(request, exc):
    if ENV == 'production':
        logger.error(f"Unhandled exception: {exc}")
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error"}
        )
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc)}
    )


@app.exception_handler(404)
async def not_found_handler(request, exc):
    return JSONResponse(
        status_code=404,
        content={"detail": "Not found"}
    )


# Add Security Headers Middleware (before CORS)
app.add_middleware(SecurityHeadersMiddleware)

# Add Rate Limiting Middleware
app.add_middleware(RateLimitMiddleware, public_rpm=60, contact_rpm=5, admin_rpm=30)

# Configure CORS
if not CORS_ORIGINS or CORS_ORIGINS.strip() == '':
    origins = ["http://localhost:3000", "http://localhost:5173"]
    logger.warning("CORS_ORIGINS not set, using localhost only")
elif CORS_ORIGINS == "*":
    origins = ["*"]
else:
    origins = [o.strip() for o in CORS_ORIGINS.split(",") if o.strip()]
logger.info(f"CORS origins: {origins}")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=CORS_ORIGINS not in ('', '*'),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create API Router with /api prefix
api_router = APIRouter(prefix="/api")


# Root endpoint
@api_router.get("/")
async def root():
    return {"message": "ReRoute API", "module": "returns"}


# Health check endpoints
@api_router.get("/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}


@api_router.get("/status")
async def status_check():
    return {"status": "ok", "service": "reroute-backend"}


# Include ReRoute route modules
api_router.include_router(returns.router)
api_router.include_router(ai_classify.router)

# Mount the API router
app.include_router(api_router)


# Startup/Shutdown events
@app.on_event("startup")
async def startup_checks():
    logger.info("ReRoute backend started successfully")
    logger.info(f"CORS origins configured: {origins}")


@app.on_event("shutdown")
async def shutdown_event():
    logger.info("ReRoute backend shutting down")

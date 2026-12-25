"""Krishi-Kishan FastAPI Application Entry Point."""

from contextlib import asynccontextmanager
from urllib.parse import urlparse

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.endpoints.health import health_check
from app.api.router import api_router
from app.core.config import settings
from app.db.init_db import init_db

SAFE_HTTP_METHODS = {"GET", "HEAD", "OPTIONS", "TRACE"}


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Manage application startup and shutdown lifecycle."""
    init_db()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_PREFIX}/openapi.json",
    description="Krishi-Kishan — Your Smart Farming Companion API",
    lifespan=lifespan,
)

# Ensure tables exist even on serverless runtimes that skip ASGI lifespan
init_db()


@app.middleware("http")
async def csrf_origin_guard(request: Request, call_next):
    """Reject cross-origin state-changing requests carrying a session cookie."""
    if request.method not in SAFE_HTTP_METHODS:
        has_session_cookie = bool(request.cookies.get(settings.AUTH_COOKIE_NAME))
        if has_session_cookie:
            origin = request.headers.get("origin")
            referer = request.headers.get("referer")
            source_origin = origin
            if not source_origin and referer:
                parsed = urlparse(referer)
                if parsed.scheme and parsed.netloc:
                    source_origin = f"{parsed.scheme}://{parsed.netloc}"

            if source_origin:
                allowed = set(settings.BACKEND_CORS_ORIGINS)
                self_origin = f"{request.url.scheme}://{request.url.netloc}"
                allowed.add(self_origin)
                if source_origin not in allowed:
                    return JSONResponse(
                        status_code=403,
                        content={
                            "detail": "Cross-origin state-changing request rejected by CSRF protection."
                        },
                    )

    return await call_next(request)


if settings.BACKEND_CORS_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

app.include_router(api_router, prefix=settings.API_V1_PREFIX)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Return a structured JSON error so CORS headers are preserved."""
    headers = {}
    origin = request.headers.get("origin")
    if origin and origin in settings.BACKEND_CORS_ORIGINS:
        headers["Access-Control-Allow-Origin"] = origin
        headers["Access-Control-Allow-Credentials"] = "true"
    return JSONResponse(
        status_code=500,
        content={"detail": f"Server error ({type(exc).__name__}). Please retry."},
        headers=headers,
    )


@app.get("/health", tags=["Health"], summary="Root health check")
def root_health() -> dict:
    """Root-level health endpoint for quick uptime probes."""
    return health_check()

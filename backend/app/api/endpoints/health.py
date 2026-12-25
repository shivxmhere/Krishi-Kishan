"""Health check endpoint."""

from datetime import datetime, timezone

from fastapi import APIRouter

from app.core.config import settings
from app.db.database import check_db_connection, get_db_dialect

router = APIRouter()


@router.get("/health", summary="Service health check")
def health_check() -> dict:
    """Return API status, version, environment, and database connectivity."""
    db_ok = check_db_connection()
    return {
        "status": "ok" if db_ok else "degraded",
        "service": settings.APP_NAME,
        "version": settings.VERSION,
        "environment": settings.APP_ENV,
        "database": "connected" if db_ok else "disconnected",
        "database_dialect": get_db_dialect(),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }

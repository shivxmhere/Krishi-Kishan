"""FastAPI authentication dependencies."""

from typing import Optional

from fastapi import Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import decode_access_token
from app.db.database import get_db
from app.models.farmer import Farmer


def _extract_token(request: Request) -> Optional[str]:
    cookie_token = request.cookies.get(settings.AUTH_COOKIE_NAME)
    if cookie_token:
        return cookie_token.strip()

    auth_header = request.headers.get("Authorization")
    if auth_header and auth_header.lower().startswith("bearer "):
        token = auth_header[7:].strip()
        return token if token else None

    return None


def get_optional_farmer(
    request: Request,
    db: Session = Depends(get_db),
) -> Optional[Farmer]:
    """Return authenticated Farmer if valid session token exists, else None."""
    token = _extract_token(request)
    if not token:
        return None

    farmer_id = decode_access_token(token)
    if farmer_id is None:
        return None

    farmer = db.query(Farmer).filter(Farmer.id == farmer_id).first()
    if not farmer or not farmer.is_active or farmer.is_system_legacy:
        return None
    return farmer


def get_current_farmer(
    request: Request,
    db: Session = Depends(get_db),
) -> Farmer:
    """Require an authenticated, active Farmer or raise HTTP 401."""
    token = _extract_token(request)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Please sign in.",
        )

    farmer_id = decode_access_token(token)
    if farmer_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session. Please sign in again.",
        )

    farmer = db.query(Farmer).filter(Farmer.id == farmer_id).first()
    if not farmer or not farmer.is_active or farmer.is_system_legacy:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Account is inactive or unavailable.",
        )
    return farmer

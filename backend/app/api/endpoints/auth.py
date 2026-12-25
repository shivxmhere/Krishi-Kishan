"""Authentication endpoints: register, login, logout, and current session."""

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_farmer
from app.core.config import settings
from app.core.security import (
    create_access_token,
    hash_password,
    login_rate_limiter,
    verify_password,
)
from app.db.database import get_db
from app.models.farmer import Farmer
from app.schemas.auth import (
    FarmerLoginRequest,
    FarmerOut,
    FarmerRegisterRequest,
)

router = APIRouter()


def _to_farmer_out(farmer: Farmer) -> FarmerOut:
    photo_url = None
    if farmer.profile_photo_filename:
        version_ts = int(farmer.updated_at.timestamp()) if farmer.updated_at else 0
        photo_url = f"{settings.API_V1_PREFIX}/farmers/me/photo?v={version_ts}"

    return FarmerOut(
        id=farmer.id,
        full_name=farmer.full_name,
        email=farmer.email,
        phone_number=farmer.phone_number,
        profile_photo_url=photo_url,
        village=farmer.village,
        district=farmer.district,
        state=farmer.state,
        country=farmer.country,
        postal_code=farmer.postal_code,
        preferred_language=farmer.preferred_language or "en",
        latitude=farmer.latitude,
        longitude=farmer.longitude,
        location_source=farmer.location_source,
        created_at=farmer.created_at,
        updated_at=farmer.updated_at,
    )


def _set_auth_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key=settings.AUTH_COOKIE_NAME,
        value=token,
        httponly=True,
        secure=settings.AUTH_COOKIE_SECURE,
        samesite=settings.AUTH_COOKIE_SAMESITE,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )


@router.post(
    "/register",
    response_model=FarmerOut,
    status_code=status.HTTP_201_CREATED,
)
def register_farmer(
    payload: FarmerRegisterRequest,
    response: Response,
    db: Session = Depends(get_db),
) -> FarmerOut:
    """Register a new farmer account with Argon2id password hashing."""
    existing = db.query(Farmer).filter(Farmer.email == payload.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email address already exists.",
        )

    farmer = Farmer(
        full_name=payload.full_name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        phone_number=payload.phone_number,
        village=payload.village,
        district=payload.district,
        state=payload.state,
        is_active=True,
        is_system_legacy=False,
    )
    db.add(farmer)
    db.commit()
    db.refresh(farmer)

    token = create_access_token(farmer.id)
    _set_auth_cookie(response, token)
    return _to_farmer_out(farmer)


@router.post("/login", response_model=FarmerOut)
def login_farmer(
    payload: FarmerLoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> FarmerOut:
    """Authenticate a farmer and issue an HttpOnly JWT session cookie."""
    client_ip = request.client.host if request.client else "unknown"
    rate_key = f"{client_ip}:{payload.email}"

    if login_rate_limiter.is_limited(rate_key):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many failed login attempts. Please wait a few minutes and try again.",
        )

    farmer = db.query(Farmer).filter(Farmer.email == payload.email).first()
    if (
        not farmer
        or not farmer.is_active
        or farmer.is_system_legacy
        or not verify_password(payload.password, farmer.password_hash)
    ):
        login_rate_limiter.record_failure(rate_key)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
        )

    login_rate_limiter.reset(rate_key)
    token = create_access_token(farmer.id)
    _set_auth_cookie(response, token)
    return _to_farmer_out(farmer)


@router.post("/logout", status_code=status.HTTP_200_OK)
def logout_farmer(response: Response) -> dict:
    """Clear the authenticated session cookie."""
    response.delete_cookie(
        key=settings.AUTH_COOKIE_NAME,
        path="/",
        httponly=True,
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )
    return {"status": "logged_out"}


@router.get("/me", response_model=FarmerOut)
def get_me(current_farmer: Farmer = Depends(get_current_farmer)) -> FarmerOut:
    """Return the currently authenticated farmer profile."""
    return _to_farmer_out(current_farmer)

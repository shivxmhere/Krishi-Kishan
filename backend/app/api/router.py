"""Top-level API v1 router."""

from fastapi import APIRouter

from app.api.endpoints import health, market

api_router = APIRouter()
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(market.router, prefix="/market", tags=["Market"])

"""Top-level API v1 router."""

from fastapi import APIRouter

from app.api.endpoints import ai, health, market, marketplace

api_router = APIRouter()
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI"])
api_router.include_router(market.router, prefix="/market", tags=["Market"])
api_router.include_router(
    marketplace.router, prefix="/marketplace", tags=["Marketplace"]
)

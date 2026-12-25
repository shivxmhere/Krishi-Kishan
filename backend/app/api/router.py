"""Top-level API v1 router."""

from fastapi import APIRouter

from app.api.endpoints import ai, auth, farmers, farms, health, market, marketplace

api_router = APIRouter()
api_router.include_router(health.router, tags=["Health"])
api_router.include_router(auth.router, prefix="/auth", tags=["Authentication"])
api_router.include_router(farmers.router, prefix="/farmers", tags=["Farmers"])
api_router.include_router(farms.router, tags=["Farms & Crops"])
api_router.include_router(ai.router, prefix="/ai", tags=["AI"])
api_router.include_router(market.router, prefix="/market", tags=["Market"])
api_router.include_router(
    marketplace.router, prefix="/marketplace", tags=["Marketplace"]
)

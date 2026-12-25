"""Market Intelligence API endpoints."""

from typing import Optional

from fastapi import APIRouter, Query

from app.schemas.market import MarketPricesResponse
from app.services.market_service import fetch_mandi_prices

router = APIRouter()


@router.get(
    "/prices",
    response_model=MarketPricesResponse,
    summary="Fetch daily AGMARKNET mandi prices",
)
async def get_market_prices(
    commodity: Optional[str] = Query(default=None, max_length=80),
    variety: Optional[str] = Query(default=None, max_length=80),
    state: Optional[str] = Query(default=None, max_length=80),
    district: Optional[str] = Query(default=None, max_length=80),
    market: Optional[str] = Query(default=None, max_length=80),
    arrival_date: Optional[str] = Query(
        default=None,
        max_length=20,
        description="Optional date filter in DD/MM/YYYY format.",
    ),
    limit: int = Query(default=25, ge=1, le=100),
    offset: int = Query(default=0, ge=0),
) -> MarketPricesResponse:
    """Retrieve daily wholesale mandi prices from AGMARKNET (live API with local dataset fallback)."""
    return await fetch_mandi_prices(
        commodity=commodity,
        variety=variety,
        state=state,
        district=district,
        market=market,
        arrival_date=arrival_date,
        limit=limit,
        offset=offset,
    )

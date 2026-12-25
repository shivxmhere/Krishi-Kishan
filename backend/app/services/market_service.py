"""Market data service for official AGMARKNET / data.gov.in mandi prices."""

from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx

from app.core.config import settings
from app.schemas.market import MarketPriceRecord, MarketPricesResponse

DATA_GOV_BASE_URL = "https://api.data.gov.in/resource"
UPSTREAM_TIMEOUT_SECONDS = 12.0


def _parse_price(value: Any) -> Optional[float]:
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return float(value)
    if isinstance(value, str):
        cleaned = value.strip().replace(",", "")
        if not cleaned or cleaned.upper() in {"NA", "N/A", "NR", "-"}:
            return None
        try:
            return float(cleaned)
        except ValueError:
            return None
    return None


def _clean_text(value: Any, fallback: str = "Not specified") -> str:
    if isinstance(value, str):
        trimmed = value.strip()
        return trimmed if trimmed else fallback
    return fallback


def _normalize_record(raw: Dict[str, Any]) -> MarketPriceRecord:
    return MarketPriceRecord(
        commodity=_clean_text(raw.get("commodity")),
        variety=_clean_text(raw.get("variety"), fallback="Standard"),
        grade=_clean_text(raw.get("grade"), fallback="FAQ"),
        state=_clean_text(raw.get("state")),
        district=_clean_text(raw.get("district")),
        market=_clean_text(raw.get("market")),
        arrival_date=_clean_text(raw.get("arrival_date")),
        min_price=_parse_price(raw.get("min_price")),
        max_price=_parse_price(raw.get("max_price")),
        modal_price=_parse_price(raw.get("modal_price")),
        unit="₹/quintal",
    )


async def fetch_mandi_prices(
    *,
    commodity: Optional[str] = None,
    state: Optional[str] = None,
    district: Optional[str] = None,
    market: Optional[str] = None,
    arrival_date: Optional[str] = None,
    limit: int = 25,
    offset: int = 0,
) -> MarketPricesResponse:
    """Retrieve and normalize daily mandi prices from data.gov.in AGMARKNET."""
    retrieved_at = datetime.now(timezone.utc).isoformat()
    api_key = (settings.DATA_GOV_IN_API_KEY or "").strip()

    if not api_key:
        return MarketPricesResponse(
            status="unavailable",
            reason="api_key_missing",
            message=(
                "The official data.gov.in API key (DATA_GOV_IN_API_KEY) is not configured "
                "on the backend server. Configure a valid key in backend/.env to load "
                "daily AGMARKNET mandi prices."
            ),
            retrieved_at=retrieved_at,
            limit=limit,
            offset=offset,
        )

    params: Dict[str, str] = {
        "api-key": api_key,
        "format": "json",
        "limit": str(limit),
        "offset": str(offset),
    }

    if commodity and commodity.strip():
        params["filters[commodity]"] = commodity.strip()
    if state and state.strip():
        params["filters[state]"] = state.strip()
    if district and district.strip():
        params["filters[district]"] = district.strip()
    if market and market.strip():
        params["filters[market]"] = market.strip()
    if arrival_date and arrival_date.strip():
        params["filters[arrival_date]"] = arrival_date.strip()

    url = f"{DATA_GOV_BASE_URL}/{settings.DATA_GOV_IN_MARKET_RESOURCE_ID}"

    try:
        async with httpx.AsyncClient(timeout=UPSTREAM_TIMEOUT_SECONDS) as client:
            response = await client.get(url, params=params)
    except httpx.TimeoutException:
        return MarketPricesResponse(
            status="unavailable",
            reason="upstream_timeout",
            message=(
                "The official data.gov.in AGMARKNET service timed out. Please retry "
                "in a moment or check the official AGMARKNET portal directly."
            ),
            retrieved_at=retrieved_at,
            limit=limit,
            offset=offset,
        )
    except httpx.RequestError:
        return MarketPricesResponse(
            status="unavailable",
            reason="network_error",
            message=(
                "Unable to reach the official data.gov.in service due to a network error."
            ),
            retrieved_at=retrieved_at,
            limit=limit,
            offset=offset,
        )

    if response.status_code >= 400:
        return MarketPricesResponse(
            status="unavailable",
            reason="upstream_http_error",
            message=(
                f"The official data.gov.in service returned HTTP {response.status_code}. "
                "Verify your DATA_GOV_IN_API_KEY or retry later."
            ),
            retrieved_at=retrieved_at,
            limit=limit,
            offset=offset,
        )

    try:
        payload = response.json()
    except ValueError:
        return MarketPricesResponse(
            status="unavailable",
            reason="invalid_upstream_response",
            message="Received an invalid JSON response from data.gov.in.",
            retrieved_at=retrieved_at,
            limit=limit,
            offset=offset,
        )

    if not isinstance(payload, dict) or not isinstance(payload.get("records"), list):
        return MarketPricesResponse(
            status="unavailable",
            reason="invalid_upstream_response",
            message="Unexpected data structure returned by data.gov.in.",
            retrieved_at=retrieved_at,
            limit=limit,
            offset=offset,
        )

    raw_records: List[Dict[str, Any]] = [
        item for item in payload["records"] if isinstance(item, dict)
    ]
    normalized = [_normalize_record(item) for item in raw_records]

    total_raw = payload.get("total")
    try:
        total = int(total_raw) if total_raw is not None else len(normalized)
    except (TypeError, ValueError):
        total = len(normalized)

    return MarketPricesResponse(
        status="ok",
        retrieved_at=retrieved_at,
        total=total,
        limit=limit,
        offset=offset,
        records=normalized,
    )

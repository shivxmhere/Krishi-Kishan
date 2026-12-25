"""Market data service for official AGMARKNET / data.gov.in mandi prices with local dataset fallback."""

import csv
import time
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional, Tuple

import httpx

from app.core.config import settings
from app.schemas.market import MarketPriceRecord, MarketPricesResponse

DATA_GOV_BASE_URL = "https://api.data.gov.in/resource"
UPSTREAM_TIMEOUT_SECONDS = 5.0
UPSTREAM_COOLDOWN_SECONDS = 180.0

_BACKEND_ROOT = Path(__file__).resolve().parents[2]
_PROJECT_ROOT = Path(__file__).resolve().parents[3]
_LOCAL_DATASET_PATH = (
    _BACKEND_ROOT / "9ef84268-d588-465a-a308-a864a43d0070.csv"
    if (_BACKEND_ROOT / "9ef84268-d588-465a-a308-a864a43d0070.csv").exists()
    else _PROJECT_ROOT / "9ef84268-d588-465a-a308-a864a43d0070.csv"
)

_upstream_cooldown_until: float = 0.0
_last_upstream_reason: Optional[
    Literal[
        "api_key_missing",
        "upstream_timeout",
        "upstream_http_error",
        "invalid_upstream_response",
        "network_error",
    ]
] = None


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
        commodity=_clean_text(raw.get("commodity") or raw.get("Commodity")),
        variety=_clean_text(
            raw.get("variety") or raw.get("Variety"), fallback="Standard"
        ),
        grade=_clean_text(raw.get("grade") or raw.get("Grade"), fallback="FAQ"),
        state=_clean_text(raw.get("state") or raw.get("State")),
        district=_clean_text(raw.get("district") or raw.get("District")),
        market=_clean_text(raw.get("market") or raw.get("Market")),
        arrival_date=_clean_text(
            raw.get("arrival_date") or raw.get("Arrival_Date")
        ),
        min_price=_parse_price(raw.get("min_price") or raw.get("Min_x0020_Price")),
        max_price=_parse_price(raw.get("max_price") or raw.get("Max_x0020_Price")),
        modal_price=_parse_price(
            raw.get("modal_price") or raw.get("Modal_x0020_Price")
        ),
        unit="₹/quintal",
    )


@lru_cache(maxsize=1)
def _load_local_dataset() -> Tuple[List[MarketPriceRecord], List[str], List[str], Optional[str]]:
    """Load and index the official AGMARKNET CSV dataset once in memory."""
    if not _LOCAL_DATASET_PATH.exists():
        return [], [], [], None

    records: List[MarketPriceRecord] = []
    states_set = set()
    commodities_set = set()
    dates_set = set()

    with _LOCAL_DATASET_PATH.open("r", encoding="utf-8-sig", newline="") as fh:
        reader = csv.DictReader(fh)
        for row in reader:
            rec = _normalize_record(row)
            records.append(rec)
            if rec.state and rec.state != "Not specified":
                states_set.add(rec.state)
            if rec.commodity and rec.commodity != "Not specified":
                commodities_set.add(rec.commodity)
            if rec.arrival_date and rec.arrival_date != "Not specified":
                dates_set.add(rec.arrival_date)

    dataset_date = sorted(dates_set)[-1] if dates_set else None
    return records, sorted(states_set), sorted(commodities_set), dataset_date


def _matches_filter(value: str, query: Optional[str]) -> bool:
    if not query or not query.strip():
        return True
    return query.strip().lower() in value.lower()


def _query_local_dataset(
    *,
    commodity: Optional[str],
    variety: Optional[str],
    state: Optional[str],
    district: Optional[str],
    market: Optional[str],
    arrival_date: Optional[str],
    limit: int,
    offset: int,
) -> Tuple[List[MarketPriceRecord], int, List[str], List[str], Optional[str]]:
    all_records, states, commodities, dataset_date = _load_local_dataset()
    if not all_records:
        return [], 0, [], [], None

    filtered = [
        rec
        for rec in all_records
        if _matches_filter(rec.commodity, commodity)
        and _matches_filter(rec.variety, variety)
        and _matches_filter(rec.state, state)
        and _matches_filter(rec.district, district)
        and _matches_filter(rec.market, market)
        and (
            not arrival_date
            or not arrival_date.strip()
            or rec.arrival_date == arrival_date.strip()
        )
    ]

    total = len(filtered)
    sliced = filtered[offset : offset + limit]
    return sliced, total, states, commodities, dataset_date


async def fetch_mandi_prices(
    *,
    commodity: Optional[str] = None,
    variety: Optional[str] = None,
    state: Optional[str] = None,
    district: Optional[str] = None,
    market: Optional[str] = None,
    arrival_date: Optional[str] = None,
    limit: int = 25,
    offset: int = 0,
) -> MarketPricesResponse:
    """Retrieve daily mandi prices from live data.gov.in API, falling back to verified local AGMARKNET dataset."""
    global _upstream_cooldown_until, _last_upstream_reason

    retrieved_at = datetime.now(timezone.utc).isoformat()
    api_key = (settings.DATA_GOV_IN_API_KEY or "").strip()

    local_records, local_total, avail_states, avail_commodities, dataset_date = _query_local_dataset(
        commodity=commodity,
        variety=variety,
        state=state,
        district=district,
        market=market,
        arrival_date=arrival_date,
        limit=limit,
        offset=offset,
    )
    local_available = bool(avail_states or avail_commodities)

    upstream_reason: Optional[
        Literal[
            "api_key_missing",
            "upstream_timeout",
            "upstream_http_error",
            "invalid_upstream_response",
            "network_error",
        ]
    ] = None
    upstream_message: Optional[str] = None

    now = time.monotonic()
    if not api_key:
        upstream_reason = "api_key_missing"
        upstream_message = (
            "The official data.gov.in API key (DATA_GOV_IN_API_KEY) is not configured."
        )
    elif now < _upstream_cooldown_until and local_available:
        upstream_reason = _last_upstream_reason or "upstream_timeout"
        upstream_message = (
            "Live data.gov.in API is temporarily in cooldown after a recent timeout; serving verified local AGMARKNET dataset."
        )
    else:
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

            if response.status_code >= 400:
                upstream_reason = "upstream_http_error"
                upstream_message = (
                    f"data.gov.in returned HTTP {response.status_code}."
                )
            else:
                try:
                    payload = response.json()
                    if isinstance(payload, dict) and isinstance(
                        payload.get("records"), list
                    ):
                        raw_records = [
                            item
                            for item in payload["records"]
                            if isinstance(item, dict)
                        ]
                        normalized = [_normalize_record(item) for item in raw_records]
                        if variety and variety.strip():
                            normalized = [
                                r
                                for r in normalized
                                if _matches_filter(r.variety, variety)
                            ]
                        total_raw = payload.get("total")
                        try:
                            total = (
                                int(total_raw)
                                if total_raw is not None
                                else len(normalized)
                            )
                        except (TypeError, ValueError):
                            total = len(normalized)

                        _upstream_cooldown_until = 0.0
                        _last_upstream_reason = None

                        live_date = (
                            normalized[0].arrival_date if normalized else dataset_date
                        )
                        return MarketPricesResponse(
                            status="ok",
                            source_mode="live_api",
                            source_name="AGMARKNET via data.gov.in (Live API)",
                            dataset_date=live_date,
                            retrieved_at=retrieved_at,
                            total=total,
                            limit=limit,
                            offset=offset,
                            available_states=avail_states,
                            available_commodities=avail_commodities,
                            records=normalized,
                        )
                    else:
                        upstream_reason = "invalid_upstream_response"
                        upstream_message = (
                            "Unexpected data structure returned by data.gov.in."
                        )
                except ValueError:
                    upstream_reason = "invalid_upstream_response"
                    upstream_message = "Invalid JSON returned by data.gov.in."
        except httpx.TimeoutException:
            upstream_reason = "upstream_timeout"
            upstream_message = "The official data.gov.in AGMARKNET service timed out."
        except httpx.RequestError:
            upstream_reason = "network_error"
            upstream_message = "Network error while contacting data.gov.in."

        if upstream_reason is not None:
            _upstream_cooldown_until = time.monotonic() + UPSTREAM_COOLDOWN_SECONDS
            _last_upstream_reason = upstream_reason

    # Fallback to verified local AGMARKNET dataset if available
    if local_available:
        return MarketPricesResponse(
            status="ok",
            source_mode="local_dataset",
            reason=upstream_reason,
            message=upstream_message,
            source_name="Official AGMARKNET Dataset (data.gov.in)",
            dataset_date=dataset_date,
            retrieved_at=retrieved_at,
            total=local_total,
            limit=limit,
            offset=offset,
            available_states=avail_states,
            available_commodities=avail_commodities,
            records=local_records,
        )

    return MarketPricesResponse(
        status="unavailable",
        source_mode="unavailable",
        reason=upstream_reason,
        message=upstream_message,
        retrieved_at=retrieved_at,
        limit=limit,
        offset=offset,
    )

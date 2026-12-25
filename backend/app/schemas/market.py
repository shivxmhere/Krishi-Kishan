"""Pydantic schemas for Market Intelligence endpoints."""

from typing import List, Literal, Optional

from pydantic import BaseModel, Field


class MarketPriceRecord(BaseModel):
    commodity: str
    variety: str
    grade: str
    state: str
    district: str
    market: str
    arrival_date: str
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    modal_price: Optional[float] = None
    unit: str = "₹/quintal"


class MarketPricesResponse(BaseModel):
    status: Literal["ok", "unavailable"]
    source_mode: Literal["live_api", "local_dataset", "unavailable"] = "unavailable"
    reason: Optional[
        Literal[
            "api_key_missing",
            "upstream_timeout",
            "upstream_http_error",
            "invalid_upstream_response",
            "network_error",
        ]
    ] = None
    message: Optional[str] = None
    source_name: str = "AGMARKNET via data.gov.in"
    dataset_date: Optional[str] = None
    dataset_url: str = (
        "https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi"
    )
    official_portal_url: str = "https://agmarknet.gov.in/"
    historical_supported: bool = False
    historical_note: str = (
        "The official data.gov.in daily mandi dataset (resource 9ef84268-d588-465a-a308-a864a43d0070) "
        "provides a daily snapshot only and does not expose multi-day historical time series."
    )
    retrieved_at: str
    total: int = 0
    limit: int = Field(default=25, ge=1, le=100)
    offset: int = Field(default=0, ge=0)
    available_states: List[str] = Field(default_factory=list)
    available_commodities: List[str] = Field(default_factory=list)
    records: List[MarketPriceRecord] = Field(default_factory=list)

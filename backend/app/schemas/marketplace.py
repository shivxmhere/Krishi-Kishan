"""Pydantic schemas for Farmer Connect & Marketplace."""

from datetime import date, datetime
from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

ProduceCategory = Literal[
    "cereals",
    "pulses",
    "vegetables",
    "fruits",
    "oilseeds",
    "other",
]
ListingStatus = Literal["available", "unavailable"]


def _strip_required(value: str, field_name: str) -> str:
    cleaned = value.strip()
    if not cleaned:
        raise ValueError(f"{field_name} cannot be empty.")
    return cleaned


def _strip_optional(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    cleaned = value.strip()
    return cleaned if cleaned else None


class ListingCreate(BaseModel):
    crop_name: str = Field(..., min_length=2, max_length=100)
    category: ProduceCategory
    variety: Optional[str] = Field(default=None, max_length=100)
    quantity: float = Field(..., gt=0, le=100000)
    quantity_unit: str = Field(..., min_length=1, max_length=30)
    expected_price: float = Field(..., ge=0, le=1000000)
    price_unit: str = Field(..., min_length=1, max_length=30)
    quality_grade: Optional[str] = Field(default=None, max_length=60)
    village: str = Field(..., min_length=2, max_length=100)
    district: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    availability_date: str = Field(..., min_length=10, max_length=20)
    description: Optional[str] = Field(default=None, max_length=1000)
    contact_preference: Optional[str] = Field(default=None, max_length=60)
    farmer_display_name: str = Field(
        default="Ramesh Patel (Demo Farmer)", min_length=2, max_length=100
    )
    owner_key: str = Field(default="demo-farmer-1", min_length=2, max_length=64)

    @field_validator("crop_name", "quantity_unit", "price_unit", "village", "district", "state", "farmer_display_name", "owner_key")
    @classmethod
    def validate_required_text(cls, v: str, info) -> str:
        return _strip_required(v, info.field_name)

    @field_validator("variety", "quality_grade", "description", "contact_preference")
    @classmethod
    def validate_optional_text(cls, v: Optional[str]) -> Optional[str]:
        return _strip_optional(v)

    @field_validator("availability_date")
    @classmethod
    def validate_date(cls, v: str) -> str:
        cleaned = v.strip()
        try:
            date.fromisoformat(cleaned)
        except ValueError as exc:
            raise ValueError("availability_date must be a valid YYYY-MM-DD date.") from exc
        return cleaned


class ListingUpdate(BaseModel):
    crop_name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    category: Optional[ProduceCategory] = None
    variety: Optional[str] = Field(default=None, max_length=100)
    quantity: Optional[float] = Field(default=None, gt=0, le=100000)
    quantity_unit: Optional[str] = Field(default=None, min_length=1, max_length=30)
    expected_price: Optional[float] = Field(default=None, ge=0, le=1000000)
    price_unit: Optional[str] = Field(default=None, min_length=1, max_length=30)
    quality_grade: Optional[str] = Field(default=None, max_length=60)
    village: Optional[str] = Field(default=None, min_length=2, max_length=100)
    district: Optional[str] = Field(default=None, min_length=2, max_length=100)
    state: Optional[str] = Field(default=None, min_length=2, max_length=100)
    availability_date: Optional[str] = Field(default=None, min_length=10, max_length=20)
    description: Optional[str] = Field(default=None, max_length=1000)
    contact_preference: Optional[str] = Field(default=None, max_length=60)
    status: Optional[ListingStatus] = None

    @field_validator("availability_date")
    @classmethod
    def validate_date(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return None
        cleaned = v.strip()
        try:
            date.fromisoformat(cleaned)
        except ValueError as exc:
            raise ValueError("availability_date must be a valid YYYY-MM-DD date.") from exc
        return cleaned


class ListingOut(BaseModel):
    id: int
    crop_name: str
    category: str
    variety: Optional[str]
    quantity: float
    quantity_unit: str
    expected_price: float
    price_unit: str
    quality_grade: Optional[str]
    village: str
    district: str
    state: str
    availability_date: str
    description: Optional[str]
    contact_preference: Optional[str]
    farmer_display_name: str
    owner_key: str
    is_demo: bool
    status: str
    enquiry_count: int = 0
    created_at: datetime
    updated_at: datetime


class ListingListResponse(BaseModel):
    total: int
    persistence_mode: Literal["sqlite_backend"] = "sqlite_backend"
    listings: List[ListingOut]


class EnquiryCreate(BaseModel):
    buyer_name: str = Field(..., min_length=2, max_length=100)
    contact_details: str = Field(..., min_length=5, max_length=120)
    requested_quantity: float = Field(..., gt=0, le=100000)
    message: str = Field(..., min_length=5, max_length=600)

    @field_validator("buyer_name", "contact_details", "message")
    @classmethod
    def validate_required(cls, v: str, info) -> str:
        return _strip_required(v, info.field_name)


class EnquiryOut(BaseModel):
    id: int
    listing_id: int
    buyer_name: str
    requested_quantity: float
    message: str
    created_at: datetime
    delivery_note: str = (
        "Enquiry saved to the Krishi-Kishan backend database. Automated SMS or "
        "phone delivery to the farmer is not active in this step."
    )


class OwnerEnquiryOut(BaseModel):
    id: int
    listing_id: int
    buyer_name: str
    contact_details: str
    requested_quantity: float
    message: str
    created_at: datetime

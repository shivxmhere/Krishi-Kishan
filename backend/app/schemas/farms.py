"""Pydantic schemas for Farm and Crop Profile management."""

from datetime import date, datetime
from typing import List, Optional

from pydantic import BaseModel, Field, field_validator


def _strip_req(v: str, name: str) -> str:
    cleaned = v.strip()
    if not cleaned:
        raise ValueError(f"{name} cannot be empty.")
    return cleaned


def _strip_opt(v: Optional[str]) -> Optional[str]:
    if v is None:
        return None
    cleaned = v.strip()
    return cleaned if cleaned else None


def _validate_iso_date_opt(v: Optional[str]) -> Optional[str]:
    cleaned = _strip_opt(v)
    if cleaned is None:
        return None
    try:
        date.fromisoformat(cleaned)
    except ValueError as exc:
        raise ValueError("Date must be in YYYY-MM-DD format.") from exc
    return cleaned


class CropCreate(BaseModel):
    crop_name: str = Field(..., min_length=2, max_length=100)
    variety: Optional[str] = Field(default=None, max_length=100)
    sowing_date: Optional[str] = Field(default=None, max_length=20)
    expected_harvest_date: Optional[str] = Field(default=None, max_length=20)
    growth_stage: Optional[str] = Field(default=None, max_length=60)
    area_under_cultivation: Optional[float] = Field(default=None, gt=0, le=100000)
    area_unit: Optional[str] = Field(default=None, max_length=30)
    status: str = Field(default="active", min_length=2, max_length=30)

    @field_validator("crop_name", "status")
    @classmethod
    def clean_req(cls, v: str, info) -> str:
        return _strip_req(v, info.field_name)

    @field_validator("variety", "growth_stage", "area_unit")
    @classmethod
    def clean_opt(cls, v: Optional[str]) -> Optional[str]:
        return _strip_opt(v)

    @field_validator("sowing_date", "expected_harvest_date")
    @classmethod
    def clean_date(cls, v: Optional[str]) -> Optional[str]:
        return _validate_iso_date_opt(v)


class CropUpdate(BaseModel):
    crop_name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    variety: Optional[str] = Field(default=None, max_length=100)
    sowing_date: Optional[str] = Field(default=None, max_length=20)
    expected_harvest_date: Optional[str] = Field(default=None, max_length=20)
    growth_stage: Optional[str] = Field(default=None, max_length=60)
    area_under_cultivation: Optional[float] = Field(default=None, gt=0, le=100000)
    area_unit: Optional[str] = Field(default=None, max_length=30)
    status: Optional[str] = Field(default=None, min_length=2, max_length=30)

    @field_validator("sowing_date", "expected_harvest_date")
    @classmethod
    def clean_date(cls, v: Optional[str]) -> Optional[str]:
        return _validate_iso_date_opt(v)


class CropOut(BaseModel):
    id: int
    farm_id: int
    crop_name: str
    variety: Optional[str]
    sowing_date: Optional[str]
    expected_harvest_date: Optional[str]
    growth_stage: Optional[str]
    area_under_cultivation: Optional[float]
    area_unit: Optional[str]
    status: str
    created_at: datetime
    updated_at: datetime


class FarmCreate(BaseModel):
    farm_name: str = Field(..., min_length=2, max_length=120)
    village: str = Field(..., min_length=2, max_length=100)
    district: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    farm_area: float = Field(..., gt=0, le=100000)
    area_unit: str = Field(default="acres", min_length=1, max_length=30)
    soil_type: Optional[str] = Field(default=None, max_length=60)
    irrigation_source: Optional[str] = Field(default=None, max_length=60)

    @field_validator("farm_name", "village", "district", "state", "area_unit")
    @classmethod
    def clean_req(cls, v: str, info) -> str:
        return _strip_req(v, info.field_name)

    @field_validator("soil_type", "irrigation_source")
    @classmethod
    def clean_opt(cls, v: Optional[str]) -> Optional[str]:
        return _strip_opt(v)


class FarmUpdate(BaseModel):
    farm_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    village: Optional[str] = Field(default=None, min_length=2, max_length=100)
    district: Optional[str] = Field(default=None, min_length=2, max_length=100)
    state: Optional[str] = Field(default=None, min_length=2, max_length=100)
    farm_area: Optional[float] = Field(default=None, gt=0, le=100000)
    area_unit: Optional[str] = Field(default=None, min_length=1, max_length=30)
    soil_type: Optional[str] = Field(default=None, max_length=60)
    irrigation_source: Optional[str] = Field(default=None, max_length=60)


class FarmOut(BaseModel):
    id: int
    farmer_id: int
    farm_name: str
    village: str
    district: str
    state: str
    farm_area: float
    area_unit: str
    soil_type: Optional[str]
    irrigation_source: Optional[str]
    crops: List[CropOut] = Field(default_factory=list)
    created_at: datetime
    updated_at: datetime

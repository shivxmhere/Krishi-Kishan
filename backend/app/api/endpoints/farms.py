"""Authenticated Farm and Crop Profile CRUD endpoints."""

from typing import List

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_farmer
from app.db.database import get_db
from app.models.farmer import CropRecord, Farm, Farmer
from app.schemas.farms import (
    CropCreate,
    CropOut,
    CropUpdate,
    FarmCreate,
    FarmOut,
    FarmUpdate,
)

router = APIRouter()


def _to_crop_out(crop: CropRecord) -> CropOut:
    return CropOut(
        id=crop.id,
        farm_id=crop.farm_id,
        crop_name=crop.crop_name,
        variety=crop.variety,
        sowing_date=crop.sowing_date,
        expected_harvest_date=crop.expected_harvest_date,
        growth_stage=crop.growth_stage,
        area_under_cultivation=crop.area_under_cultivation,
        area_unit=crop.area_unit,
        status=crop.status,
        created_at=crop.created_at,
        updated_at=crop.updated_at,
    )


def _to_farm_out(farm: Farm) -> FarmOut:
    return FarmOut(
        id=farm.id,
        farmer_id=farm.farmer_id,
        farm_name=farm.farm_name,
        village=farm.village,
        district=farm.district,
        state=farm.state,
        farm_area=farm.farm_area,
        area_unit=farm.area_unit,
        soil_type=farm.soil_type,
        irrigation_source=farm.irrigation_source,
        crops=[_to_crop_out(c) for c in farm.crops],
        created_at=farm.created_at,
        updated_at=farm.updated_at,
    )


def _get_owned_farm(farm_id: int, farmer: Farmer, db: Session) -> Farm:
    farm = db.query(Farm).filter(Farm.id == farm_id).first()
    if not farm:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Farm not found.",
        )
    if farm.farmer_id != farmer.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access this farm.",
        )
    return farm


@router.get("/farms", response_model=List[FarmOut])
def list_my_farms(
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> List[FarmOut]:
    """List all farms (and their crops) belonging to the authenticated farmer."""
    farms = (
        db.query(Farm)
        .filter(Farm.farmer_id == current_farmer.id)
        .order_by(Farm.created_at.desc(), Farm.id.desc())
        .all()
    )
    return [_to_farm_out(f) for f in farms]


@router.post("/farms", response_model=FarmOut, status_code=status.HTTP_201_CREATED)
def create_farm(
    payload: FarmCreate,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> FarmOut:
    """Create a farm owned by the authenticated farmer."""
    farm = Farm(
        farmer_id=current_farmer.id,
        farm_name=payload.farm_name,
        village=payload.village,
        district=payload.district,
        state=payload.state,
        farm_area=payload.farm_area,
        area_unit=payload.area_unit,
        soil_type=payload.soil_type,
        irrigation_source=payload.irrigation_source,
    )
    db.add(farm)
    db.commit()
    db.refresh(farm)
    return _to_farm_out(farm)


@router.patch("/farms/{farm_id}", response_model=FarmOut)
def update_farm(
    farm_id: int,
    payload: FarmUpdate,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> FarmOut:
    """Update an owned farm record."""
    farm = _get_owned_farm(farm_id, current_farmer, db)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        if isinstance(value, str):
            value = value.strip()
            if field in {"soil_type", "irrigation_source"} and not value:
                value = None
        setattr(farm, field, value)
    db.commit()
    db.refresh(farm)
    return _to_farm_out(farm)


@router.delete("/farms/{farm_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_farm(
    farm_id: int,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> None:
    """Delete an owned farm and its crops."""
    farm = _get_owned_farm(farm_id, current_farmer, db)
    db.delete(farm)
    db.commit()


@router.get("/farms/{farm_id}/crops", response_model=List[CropOut])
def list_farm_crops(
    farm_id: int,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> List[CropOut]:
    """List crops belonging to an owned farm."""
    farm = _get_owned_farm(farm_id, current_farmer, db)
    return [_to_crop_out(c) for c in farm.crops]


@router.post(
    "/farms/{farm_id}/crops",
    response_model=CropOut,
    status_code=status.HTTP_201_CREATED,
)
def add_crop_to_farm(
    farm_id: int,
    payload: CropCreate,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> CropOut:
    """Add a crop record to an owned farm."""
    farm = _get_owned_farm(farm_id, current_farmer, db)
    crop = CropRecord(
        farm_id=farm.id,
        crop_name=payload.crop_name,
        variety=payload.variety,
        sowing_date=payload.sowing_date,
        expected_harvest_date=payload.expected_harvest_date,
        growth_stage=payload.growth_stage,
        area_under_cultivation=payload.area_under_cultivation,
        area_unit=payload.area_unit,
        status=payload.status,
    )
    db.add(crop)
    db.commit()
    db.refresh(crop)
    return _to_crop_out(crop)


@router.patch("/crops/{crop_id}", response_model=CropOut)
def update_crop(
    crop_id: int,
    payload: CropUpdate,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> CropOut:
    """Update a crop record belonging to an owned farm."""
    crop = db.query(CropRecord).filter(CropRecord.id == crop_id).first()
    if not crop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Crop record not found.",
        )
    _get_owned_farm(crop.farm_id, current_farmer, db)

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        if isinstance(value, str):
            value = value.strip()
            if field in {"variety", "sowing_date", "expected_harvest_date", "growth_stage", "area_unit"} and not value:
                value = None
        setattr(crop, field, value)
    db.commit()
    db.refresh(crop)
    return _to_crop_out(crop)


@router.delete("/crops/{crop_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_crop(
    crop_id: int,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> None:
    """Remove a crop record belonging to an owned farm."""
    crop = db.query(CropRecord).filter(CropRecord.id == crop_id).first()
    if not crop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Crop record not found.",
        )
    _get_owned_farm(crop.farm_id, current_farmer, db)
    db.delete(crop)
    db.commit()

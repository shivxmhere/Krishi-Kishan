"""Authenticated farmer profile endpoints."""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_farmer
from app.api.endpoints.auth import _to_farmer_out
from app.db.database import get_db
from app.models.farmer import Farmer
from app.schemas.auth import FarmerOut, FarmerProfileUpdate

router = APIRouter()


@router.get("/me", response_model=FarmerOut)
def read_farmer_profile(
    current_farmer: Farmer = Depends(get_current_farmer),
) -> FarmerOut:
    """Return the authenticated farmer's profile."""
    return _to_farmer_out(current_farmer)


@router.patch("/me", response_model=FarmerOut)
def update_farmer_profile(
    payload: FarmerProfileUpdate,
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> FarmerOut:
    """Update the authenticated farmer's editable profile fields."""
    updates = payload.model_dump(exclude_unset=True)

    if "email" in updates and updates["email"] != current_farmer.email:
        conflict = (
            db.query(Farmer)
            .filter(Farmer.email == updates["email"], Farmer.id != current_farmer.id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="This email address is already used by another account.",
            )

    for field, value in updates.items():
        setattr(current_farmer, field, value)

    db.commit()
    db.refresh(current_farmer)
    return _to_farmer_out(current_farmer)

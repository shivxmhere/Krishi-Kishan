"""Authenticated farmer profile and profile-photo endpoints."""

import os
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.deps import get_current_farmer
from app.api.endpoints.auth import _to_farmer_out
from app.core.config import settings
from app.db.database import get_db
from app.models.farmer import Farmer
from app.schemas.auth import FarmerOut, FarmerProfileUpdate
from app.services.ai_vision_service import validate_uploaded_image_bytes

router = APIRouter()

MIME_TO_EXT = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


def _safe_photo_path(filename: str) -> Path:
    base_dir = Path(settings.PROFILE_PHOTO_DIR).resolve()
    base_dir.mkdir(parents=True, exist_ok=True)
    candidate = (base_dir / os.path.basename(filename)).resolve()
    if candidate.parent != base_dir:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid profile photo reference.",
        )
    return candidate


def _delete_photo_file(filename: str | None) -> None:
    if not filename:
        return
    try:
        target = _safe_photo_path(filename)
        if target.is_file():
            target.unlink()
    except OSError:
        pass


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
    """Update the authenticated farmer's editable profile and location fields."""
    updates = payload.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(current_farmer, field, value)

    db.commit()
    db.refresh(current_farmer)
    return _to_farmer_out(current_farmer)


@router.post("/me/photo", response_model=FarmerOut)
async def upload_profile_photo(
    image: UploadFile = File(...),
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> FarmerOut:
    """Validate and save a profile photo for the authenticated farmer."""
    data = await image.read()
    valid, mime, error_msg = validate_uploaded_image_bytes(data)
    if not valid or not mime:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=error_msg or "Invalid profile image.",
        )

    ext = MIME_TO_EXT.get(mime, ".jpg")
    new_filename = f"farmer_{current_farmer.id}_{uuid4().hex}{ext}"
    dest_path = _safe_photo_path(new_filename)

    dest_path.write_bytes(data)
    old_filename = current_farmer.profile_photo_filename
    current_farmer.profile_photo_filename = new_filename

    db.commit()
    db.refresh(current_farmer)

    if old_filename and old_filename != new_filename:
        _delete_photo_file(old_filename)

    return _to_farmer_out(current_farmer)


@router.get("/me/photo")
def get_my_profile_photo(
    current_farmer: Farmer = Depends(get_current_farmer),
):
    """Serve the authenticated farmer's own profile photo."""
    if not current_farmer.profile_photo_filename:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No profile photo uploaded.",
        )

    photo_path = _safe_photo_path(current_farmer.profile_photo_filename)
    if not photo_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile photo file not found.",
        )

    return FileResponse(
        path=photo_path,
        headers={"Cache-Control": "private, no-store"},
    )


@router.delete("/me/photo", response_model=FarmerOut)
def delete_my_profile_photo(
    current_farmer: Farmer = Depends(get_current_farmer),
    db: Session = Depends(get_db),
) -> FarmerOut:
    """Remove the authenticated farmer's profile photo."""
    old_filename = current_farmer.profile_photo_filename
    current_farmer.profile_photo_filename = None
    db.commit()
    db.refresh(current_farmer)
    _delete_photo_file(old_filename)
    return _to_farmer_out(current_farmer)

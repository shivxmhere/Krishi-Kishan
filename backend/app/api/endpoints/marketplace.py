"""CRUD endpoints for Farmer Connect & Marketplace."""

from typing import Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.marketplace import BuyerEnquiry, ProduceListing
from app.schemas.marketplace import (
    EnquiryCreate,
    EnquiryOut,
    ListingCreate,
    ListingListResponse,
    ListingOut,
    ListingUpdate,
    OwnerEnquiryOut,
)

router = APIRouter()


def _to_listing_out(listing: ProduceListing, enquiry_count: int) -> ListingOut:
    return ListingOut(
        id=listing.id,
        crop_name=listing.crop_name,
        category=listing.category,
        variety=listing.variety,
        quantity=listing.quantity,
        quantity_unit=listing.quantity_unit,
        expected_price=listing.expected_price,
        price_unit=listing.price_unit,
        quality_grade=listing.quality_grade,
        village=listing.village,
        district=listing.district,
        state=listing.state,
        availability_date=listing.availability_date,
        description=listing.description,
        contact_preference=listing.contact_preference,
        farmer_display_name=listing.farmer_display_name,
        owner_key=listing.owner_key,
        is_demo=listing.is_demo,
        status=listing.status,
        enquiry_count=enquiry_count,
        created_at=listing.created_at,
        updated_at=listing.updated_at,
    )


@router.get("/listings", response_model=ListingListResponse)
def list_produce_listings(
    search: Optional[str] = Query(default=None, max_length=100),
    category: Optional[str] = Query(default=None, max_length=40),
    location: Optional[str] = Query(default=None, max_length=100),
    status_filter: Literal["available", "unavailable", "all"] = Query(
        default="all", alias="status"
    ),
    owner_key: Optional[str] = Query(default=None, max_length=64),
    sort: Literal["newest", "price_asc", "price_desc", "availability"] = Query(
        default="newest"
    ),
    db: Session = Depends(get_db),
) -> ListingListResponse:
    """List produce listings with search, filtering, and sorting."""
    query = db.query(ProduceListing)

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                ProduceListing.crop_name.ilike(term),
                ProduceListing.variety.ilike(term),
                ProduceListing.description.ilike(term),
            )
        )

    if category and category.strip() and category.strip() != "all":
        query = query.filter(ProduceListing.category == category.strip().lower())

    if location and location.strip():
        loc = f"%{location.strip()}%"
        query = query.filter(
            or_(
                ProduceListing.village.ilike(loc),
                ProduceListing.district.ilike(loc),
                ProduceListing.state.ilike(loc),
            )
        )

    if status_filter != "all":
        query = query.filter(ProduceListing.status == status_filter)

    if owner_key and owner_key.strip():
        query = query.filter(ProduceListing.owner_key == owner_key.strip())

    if sort == "price_asc":
        query = query.order_by(ProduceListing.expected_price.asc())
    elif sort == "price_desc":
        query = query.order_by(ProduceListing.expected_price.desc())
    elif sort == "availability":
        query = query.order_by(ProduceListing.availability_date.asc())
    else:
        query = query.order_by(ProduceListing.created_at.desc(), ProduceListing.id.desc())

    rows = query.all()
    if not rows:
        return ListingListResponse(total=0, listings=[])

    counts = dict(
        db.query(BuyerEnquiry.listing_id, func.count(BuyerEnquiry.id))
        .filter(BuyerEnquiry.listing_id.in_([r.id for r in rows]))
        .group_by(BuyerEnquiry.listing_id)
        .all()
    )

    return ListingListResponse(
        total=len(rows),
        listings=[_to_listing_out(r, counts.get(r.id, 0)) for r in rows],
    )


@router.post(
    "/listings",
    response_model=ListingOut,
    status_code=status.HTTP_201_CREATED,
)
def create_produce_listing(
    payload: ListingCreate,
    db: Session = Depends(get_db),
) -> ListingOut:
    """Create a new produce listing."""
    listing = ProduceListing(
        crop_name=payload.crop_name,
        category=payload.category,
        variety=payload.variety,
        quantity=payload.quantity,
        quantity_unit=payload.quantity_unit,
        expected_price=payload.expected_price,
        price_unit=payload.price_unit,
        quality_grade=payload.quality_grade,
        village=payload.village,
        district=payload.district,
        state=payload.state,
        availability_date=payload.availability_date,
        description=payload.description,
        contact_preference=payload.contact_preference,
        farmer_display_name=payload.farmer_display_name,
        owner_key=payload.owner_key,
        is_demo=False,
        status="available",
    )
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return _to_listing_out(listing, 0)


@router.get("/listings/{listing_id}", response_model=ListingOut)
def get_produce_listing(
    listing_id: int,
    db: Session = Depends(get_db),
) -> ListingOut:
    """Get full details for a single produce listing."""
    listing = db.query(ProduceListing).filter(ProduceListing.id == listing_id).first()
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produce listing not found.",
        )
    count = (
        db.query(func.count(BuyerEnquiry.id))
        .filter(BuyerEnquiry.listing_id == listing_id)
        .scalar()
        or 0
    )
    return _to_listing_out(listing, count)


@router.patch("/listings/{listing_id}", response_model=ListingOut)
def update_produce_listing(
    listing_id: int,
    payload: ListingUpdate,
    owner_key: str = Query(..., min_length=2, max_length=64),
    db: Session = Depends(get_db),
) -> ListingOut:
    """Update listing details or availability status (demo owner check)."""
    listing = db.query(ProduceListing).filter(ProduceListing.id == listing_id).first()
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produce listing not found.",
        )
    if listing.owner_key != owner_key.strip():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the demo owner of this listing can modify it.",
        )

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        if isinstance(value, str):
            value = value.strip()
            if field in {"variety", "quality_grade", "description", "contact_preference"} and not value:
                value = None
        setattr(listing, field, value)

    db.commit()
    db.refresh(listing)
    count = (
        db.query(func.count(BuyerEnquiry.id))
        .filter(BuyerEnquiry.listing_id == listing_id)
        .scalar()
        or 0
    )
    return _to_listing_out(listing, count)


@router.delete(
    "/listings/{listing_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_produce_listing(
    listing_id: int,
    owner_key: str = Query(..., min_length=2, max_length=64),
    db: Session = Depends(get_db),
) -> None:
    """Delete a produce listing and its associated enquiries (demo owner check)."""
    listing = db.query(ProduceListing).filter(ProduceListing.id == listing_id).first()
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produce listing not found.",
        )
    if listing.owner_key != owner_key.strip():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the demo owner of this listing can delete it.",
        )
    db.delete(listing)
    db.commit()


@router.post(
    "/listings/{listing_id}/enquiries",
    response_model=EnquiryOut,
    status_code=status.HTTP_201_CREATED,
)
def submit_buyer_enquiry(
    listing_id: int,
    payload: EnquiryCreate,
    db: Session = Depends(get_db),
) -> EnquiryOut:
    """Submit a buyer enquiry for an available produce listing."""
    listing = db.query(ProduceListing).filter(ProduceListing.id == listing_id).first()
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produce listing not found.",
        )
    if listing.status != "available":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This listing is currently marked as unavailable for new enquiries.",
        )

    enquiry = BuyerEnquiry(
        listing_id=listing_id,
        buyer_name=payload.buyer_name,
        contact_details=payload.contact_details,
        requested_quantity=payload.requested_quantity,
        message=payload.message,
    )
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)

    return EnquiryOut(
        id=enquiry.id,
        listing_id=enquiry.listing_id,
        buyer_name=enquiry.buyer_name,
        requested_quantity=enquiry.requested_quantity,
        message=enquiry.message,
        created_at=enquiry.created_at,
    )


@router.get(
    "/listings/{listing_id}/enquiries",
    response_model=list[OwnerEnquiryOut],
)
def list_owner_enquiries(
    listing_id: int,
    owner_key: str = Query(..., min_length=2, max_length=64),
    db: Session = Depends(get_db),
) -> list[OwnerEnquiryOut]:
    """List buyer enquiries for a listing owned by the demo farmer."""
    listing = db.query(ProduceListing).filter(ProduceListing.id == listing_id).first()
    if not listing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Produce listing not found.",
        )
    if listing.owner_key != owner_key.strip():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only the demo owner can view enquiries for this listing.",
        )

    enquiries = (
        db.query(BuyerEnquiry)
        .filter(BuyerEnquiry.listing_id == listing_id)
        .order_by(BuyerEnquiry.created_at.desc())
        .all()
    )
    return [
        OwnerEnquiryOut(
            id=e.id,
            listing_id=e.listing_id,
            buyer_name=e.buyer_name,
            contact_details=e.contact_details,
            requested_quantity=e.requested_quantity,
            message=e.message,
            created_at=e.created_at,
        )
        for e in enquiries
    ]

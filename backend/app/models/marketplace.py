"""SQLAlchemy models for Farmer Connect & Marketplace."""

from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.db.database import Base


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class ProduceListing(Base):
    __tablename__ = "produce_listings"

    id = Column(Integer, primary_key=True, index=True)
    farmer_id = Column(
        Integer,
        ForeignKey("farmers.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    crop_name = Column(String(100), nullable=False, index=True)
    category = Column(String(40), nullable=False, index=True)
    variety = Column(String(100), nullable=True)
    quantity = Column(Float, nullable=False)
    quantity_unit = Column(String(30), nullable=False)
    expected_price = Column(Float, nullable=False)
    price_unit = Column(String(30), nullable=False)
    quality_grade = Column(String(60), nullable=True)
    village = Column(String(100), nullable=False)
    district = Column(String(100), nullable=False, index=True)
    state = Column(String(100), nullable=False, index=True)
    availability_date = Column(String(20), nullable=False)
    description = Column(Text, nullable=True)
    contact_preference = Column(String(60), nullable=True)
    farmer_display_name = Column(String(100), nullable=False)
    owner_key = Column(String(64), nullable=True, index=True)
    is_demo = Column(Boolean, nullable=False, default=False)
    status = Column(String(20), nullable=False, default="available", index=True)
    created_at = Column(DateTime(timezone=True), nullable=False, default=_utc_now)
    updated_at = Column(
        DateTime(timezone=True), nullable=False, default=_utc_now, onupdate=_utc_now
    )

    farmer = relationship("Farmer", back_populates="listings")
    enquiries = relationship(
        "BuyerEnquiry",
        back_populates="listing",
        cascade="all, delete-orphan",
    )


class BuyerEnquiry(Base):
    __tablename__ = "buyer_enquiries"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(
        Integer,
        ForeignKey("produce_listings.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    buyer_name = Column(String(100), nullable=False)
    contact_details = Column(String(120), nullable=False)
    requested_quantity = Column(Float, nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), nullable=False, default=_utc_now)

    listing = relationship("ProduceListing", back_populates="enquiries")

"""Idempotent migration script from legacy SQLite marketplace DB to PostgreSQL."""

from datetime import datetime, timezone
import os
import sqlite3
import sys

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from app.core.config import settings
from app.core.security import hash_password
from app.models.farmer import Farmer
from app.models.marketplace import BuyerEnquiry, ProduceListing

LEGACY_DEMO_EMAIL = "legacy-demo-farmer@krishi-kishan.local"


def _parse_dt(value: str | None) -> datetime:
    if not value:
        return datetime.now(timezone.utc)
    try:
        dt = datetime.fromisoformat(value)
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except ValueError:
        return datetime.now(timezone.utc)


def migrate(sqlite_path: str, target_db_url: str) -> None:
    if not os.path.exists(sqlite_path):
        print(f"SQLite file not found at {sqlite_path}; nothing to migrate.")
        return

    src = sqlite3.connect(sqlite_path)
    src.row_factory = sqlite3.Row

    src_listings = src.execute("SELECT * FROM produce_listings ORDER BY id ASC").fetchall()
    src_enquiries = src.execute("SELECT * FROM buyer_enquiries ORDER BY id ASC").fetchall()
    print(
        f"Source SQLite counts -> produce_listings: {len(src_listings)}, "
        f"buyer_enquiries: {len(src_enquiries)}"
    )

    if not src_listings and not src_enquiries:
        print("Source SQLite database has 0 records; nothing to migrate.")
        src.close()
        return

    engine = create_engine(target_db_url)
    Session = sessionmaker(bind=engine)
    db = Session()

    try:
        legacy_farmer = (
            db.query(Farmer).filter(Farmer.email == LEGACY_DEMO_EMAIL).first()
        )
        if not legacy_farmer:
            legacy_farmer = Farmer(
                full_name="Ramesh Patel (Migrated Legacy Demo)",
                email=LEGACY_DEMO_EMAIL,
                password_hash=hash_password("LegacyLocked!2026#NoLogin"),
                is_active=False,
                is_system_legacy=True,
            )
            db.add(legacy_farmer)
            db.flush()

        migrated_listings = 0
        for row in src_listings:
            exists = db.query(ProduceListing).filter(ProduceListing.id == row["id"]).first()
            if exists:
                continue
            db.add(
                ProduceListing(
                    id=row["id"],
                    farmer_id=legacy_farmer.id,
                    crop_name=row["crop_name"],
                    category=row["category"],
                    variety=row["variety"],
                    quantity=row["quantity"],
                    quantity_unit=row["quantity_unit"],
                    expected_price=row["expected_price"],
                    price_unit=row["price_unit"],
                    quality_grade=row["quality_grade"],
                    village=row["village"],
                    district=row["district"],
                    state=row["state"],
                    availability_date=row["availability_date"],
                    description=row["description"],
                    contact_preference=row["contact_preference"],
                    farmer_display_name=row["farmer_display_name"],
                    owner_key=row["owner_key"],
                    is_demo=bool(row["is_demo"]),
                    status=row["status"],
                    created_at=_parse_dt(row["created_at"]),
                    updated_at=_parse_dt(row["updated_at"]),
                )
            )
            migrated_listings += 1

        db.flush()

        migrated_enquiries = 0
        for row in src_enquiries:
            exists = db.query(BuyerEnquiry).filter(BuyerEnquiry.id == row["id"]).first()
            if exists:
                continue
            db.add(
                BuyerEnquiry(
                    id=row["id"],
                    listing_id=row["listing_id"],
                    buyer_name=row["buyer_name"],
                    contact_details=row["contact_details"],
                    requested_quantity=row["requested_quantity"],
                    message=row["message"],
                    created_at=_parse_dt(row["created_at"]),
                )
            )
            migrated_enquiries += 1

        db.commit()

        # Advance PostgreSQL sequences if applicable
        if engine.dialect.name == "postgresql":
            db.execute(
                text(
                    "SELECT setval(pg_get_serial_sequence('produce_listings', 'id'), "
                    "COALESCE((SELECT MAX(id) FROM produce_listings), 1), true)"
                )
            )
            db.execute(
                text(
                    "SELECT setval(pg_get_serial_sequence('buyer_enquiries', 'id'), "
                    "COALESCE((SELECT MAX(id) FROM buyer_enquiries), 1), true)"
                )
            )
            db.commit()

        dest_listings = db.query(ProduceListing).count()
        dest_enquiries = db.query(BuyerEnquiry).count()
        print(
            f"Migrated -> listings: {migrated_listings}, enquiries: {migrated_enquiries}. "
            f"Destination totals -> listings: {dest_listings}, enquiries: {dest_enquiries}."
        )
    finally:
        db.close()
        src.close()


if __name__ == "__main__":
    default_sqlite = os.path.join(
        os.path.dirname(os.path.dirname(__file__)), "krishi_kishan.db"
    )
    migrate(default_sqlite, settings.DATABASE_URL)

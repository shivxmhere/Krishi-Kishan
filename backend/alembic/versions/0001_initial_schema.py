"""Initial Krishi-Kishan schema for farmers, farms, crops, and marketplace.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-25
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial_schema"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "farmers",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("full_name", sa.String(length=100), nullable=False),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("phone_number", sa.String(length=30), nullable=True),
        sa.Column("village", sa.String(length=100), nullable=True),
        sa.Column("district", sa.String(length=100), nullable=True),
        sa.Column("state", sa.String(length=100), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("is_system_legacy", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_farmers_id", "farmers", ["id"], unique=False)
    op.create_index("ix_farmers_email", "farmers", ["email"], unique=True)

    op.create_table(
        "farms",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("farmer_id", sa.Integer(), nullable=False),
        sa.Column("farm_name", sa.String(length=120), nullable=False),
        sa.Column("village", sa.String(length=100), nullable=False),
        sa.Column("district", sa.String(length=100), nullable=False),
        sa.Column("state", sa.String(length=100), nullable=False),
        sa.Column("farm_area", sa.Float(), nullable=False),
        sa.Column("area_unit", sa.String(length=30), nullable=False),
        sa.Column("soil_type", sa.String(length=60), nullable=True),
        sa.Column("irrigation_source", sa.String(length=60), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["farmer_id"], ["farmers.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_farms_id", "farms", ["id"], unique=False)
    op.create_index("ix_farms_farmer_id", "farms", ["farmer_id"], unique=False)

    op.create_table(
        "crop_records",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("farm_id", sa.Integer(), nullable=False),
        sa.Column("crop_name", sa.String(length=100), nullable=False),
        sa.Column("variety", sa.String(length=100), nullable=True),
        sa.Column("sowing_date", sa.String(length=20), nullable=True),
        sa.Column("expected_harvest_date", sa.String(length=20), nullable=True),
        sa.Column("growth_stage", sa.String(length=60), nullable=True),
        sa.Column("area_under_cultivation", sa.Float(), nullable=True),
        sa.Column("area_unit", sa.String(length=30), nullable=True),
        sa.Column("status", sa.String(length=30), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["farm_id"], ["farms.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_crop_records_id", "crop_records", ["id"], unique=False)
    op.create_index("ix_crop_records_farm_id", "crop_records", ["farm_id"], unique=False)

    op.create_table(
        "produce_listings",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("farmer_id", sa.Integer(), nullable=False),
        sa.Column("crop_name", sa.String(length=100), nullable=False),
        sa.Column("category", sa.String(length=40), nullable=False),
        sa.Column("variety", sa.String(length=100), nullable=True),
        sa.Column("quantity", sa.Float(), nullable=False),
        sa.Column("quantity_unit", sa.String(length=30), nullable=False),
        sa.Column("expected_price", sa.Float(), nullable=False),
        sa.Column("price_unit", sa.String(length=30), nullable=False),
        sa.Column("quality_grade", sa.String(length=60), nullable=True),
        sa.Column("village", sa.String(length=100), nullable=False),
        sa.Column("district", sa.String(length=100), nullable=False),
        sa.Column("state", sa.String(length=100), nullable=False),
        sa.Column("availability_date", sa.String(length=20), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("contact_preference", sa.String(length=60), nullable=True),
        sa.Column("farmer_display_name", sa.String(length=100), nullable=False),
        sa.Column("owner_key", sa.String(length=64), nullable=True),
        sa.Column("is_demo", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("status", sa.String(length=20), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["farmer_id"], ["farmers.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_produce_listings_id", "produce_listings", ["id"], unique=False)
    op.create_index("ix_produce_listings_farmer_id", "produce_listings", ["farmer_id"], unique=False)
    op.create_index("ix_produce_listings_crop_name", "produce_listings", ["crop_name"], unique=False)
    op.create_index("ix_produce_listings_category", "produce_listings", ["category"], unique=False)
    op.create_index("ix_produce_listings_district", "produce_listings", ["district"], unique=False)
    op.create_index("ix_produce_listings_state", "produce_listings", ["state"], unique=False)
    op.create_index("ix_produce_listings_status", "produce_listings", ["status"], unique=False)

    op.create_table(
        "buyer_enquiries",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("listing_id", sa.Integer(), nullable=False),
        sa.Column("buyer_name", sa.String(length=100), nullable=False),
        sa.Column("contact_details", sa.String(length=120), nullable=False),
        sa.Column("requested_quantity", sa.Float(), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(["listing_id"], ["produce_listings.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_buyer_enquiries_id", "buyer_enquiries", ["id"], unique=False)
    op.create_index("ix_buyer_enquiries_listing_id", "buyer_enquiries", ["listing_id"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_buyer_enquiries_listing_id", table_name="buyer_enquiries")
    op.drop_index("ix_buyer_enquiries_id", table_name="buyer_enquiries")
    op.drop_table("buyer_enquiries")

    op.drop_index("ix_produce_listings_status", table_name="produce_listings")
    op.drop_index("ix_produce_listings_state", table_name="produce_listings")
    op.drop_index("ix_produce_listings_district", table_name="produce_listings")
    op.drop_index("ix_produce_listings_category", table_name="produce_listings")
    op.drop_index("ix_produce_listings_crop_name", table_name="produce_listings")
    op.drop_index("ix_produce_listings_farmer_id", table_name="produce_listings")
    op.drop_index("ix_produce_listings_id", table_name="produce_listings")
    op.drop_table("produce_listings")

    op.drop_index("ix_crop_records_farm_id", table_name="crop_records")
    op.drop_index("ix_crop_records_id", table_name="crop_records")
    op.drop_table("crop_records")

    op.drop_index("ix_farms_farmer_id", table_name="farms")
    op.drop_index("ix_farms_id", table_name="farms")
    op.drop_table("farms")

    op.drop_index("ix_farmers_email", table_name="farmers")
    op.drop_index("ix_farmers_id", table_name="farmers")
    op.drop_table("farmers")

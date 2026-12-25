"""Enhance farmer profile with photo, extended location, coordinates, and language.

Revision ID: 0002_enhance_farmer_profile
Revises: 0001_initial_schema
Create Date: 2026-12-25
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_enhance_farmer_profile"
down_revision: Union[str, Sequence[str], None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "farmers",
        sa.Column("profile_photo_filename", sa.String(length=120), nullable=True),
    )
    op.add_column(
        "farmers",
        sa.Column("country", sa.String(length=100), nullable=True),
    )
    op.add_column(
        "farmers",
        sa.Column("postal_code", sa.String(length=20), nullable=True),
    )
    op.add_column(
        "farmers",
        sa.Column(
            "preferred_language",
            sa.String(length=32),
            nullable=False,
            server_default="en",
        ),
    )
    op.add_column(
        "farmers",
        sa.Column("latitude", sa.Float(), nullable=True),
    )
    op.add_column(
        "farmers",
        sa.Column("longitude", sa.Float(), nullable=True),
    )
    op.add_column(
        "farmers",
        sa.Column("location_source", sa.String(length=20), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("farmers", "location_source")
    op.drop_column("farmers", "longitude")
    op.drop_column("farmers", "latitude")
    op.drop_column("farmers", "preferred_language")
    op.drop_column("farmers", "postal_code")
    op.drop_column("farmers", "country")
    op.drop_column("farmers", "profile_photo_filename")

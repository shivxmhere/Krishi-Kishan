"""Database table initialization."""

from app.db.database import Base, engine
import app.models  # noqa: F401


def init_db() -> None:
    """Create database tables if they do not exist."""
    Base.metadata.create_all(bind=engine)

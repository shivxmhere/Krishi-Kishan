"""Central configuration using Pydantic Settings."""

import json
import os
from typing import Annotated, List, Optional, Union

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict


_IS_VERCEL = bool(os.environ.get("VERCEL") or os.environ.get("VERCEL_ENV"))


class Settings(BaseSettings):
    APP_NAME: str = "Krishi-Kishan API"
    APP_ENV: str = "development"
    VERSION: str = "0.1.0"
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = (
        "sqlite:////tmp/krishi_kishan.db"
        if _IS_VERCEL
        else "sqlite:///./krishi_kishan.db"
    )
    SECRET_KEY: str = "dev-only-change-before-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    AUTH_COOKIE_NAME: str = "krishi_kishan_session"
    AUTH_COOKIE_SECURE: bool = _IS_VERCEL
    AUTH_COOKIE_SAMESITE: str = "none" if _IS_VERCEL else "lax"
    LOGIN_RATE_LIMIT_MAX_ATTEMPTS: int = 10
    LOGIN_RATE_LIMIT_WINDOW_SECONDS: int = 300
    BACKEND_CORS_ORIGINS: Annotated[List[str], NoDecode] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://krishikisan.vercel.app",
    ]
    DATA_GOV_IN_API_KEY: Optional[str] = None
    DATA_GOV_IN_MARKET_RESOURCE_ID: str = "9ef84268-d588-465a-a308-a864a43d0070"

    # AI Provider (Groq + optional Gemini Vision)
    GROQ_API_KEY: Optional[str] = None
    GROQ_TEXT_MODEL: str = "openai/gpt-oss-120b"
    GROQ_VISION_MODEL: str = "meta-llama/llama-4-scout-17b-16e-instruct"
    GEMINI_API_KEY: Optional[str] = None
    GEMINI_VISION_MODEL: str = "gemini-flash-lite-latest"
    AI_REQUEST_TIMEOUT: float = 30.0
    AI_MAX_IMAGE_SIZE_MB: int = 5
    PROFILE_PHOTO_MAX_SIZE_MB: int = 5
    PROFILE_PHOTO_DIR: str = (
        "/tmp/krishi_uploads/profile_photos"
        if _IS_VERCEL
        else os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(__file__))),
            "uploads",
            "profile_photos",
        )
    )

    model_config = SettingsConfigDict(
        env_file=os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(__file__))),
            ".env",
        ),
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    @field_validator("DATABASE_URL", mode="before")
    @classmethod
    def resolve_database_url(cls, value: Optional[str]) -> str:
        raw = (
            value
            or os.environ.get("DATABASE_URL")
            or os.environ.get("POSTGRES_URL")
            or (
                "sqlite:////tmp/krishi_kishan.db"
                if _IS_VERCEL
                else "sqlite:///./krishi_kishan.db"
            )
        ).strip()
        if _IS_VERCEL and raw.startswith("sqlite:///./"):
            return "sqlite:////tmp/krishi_kishan.db"
        if raw.startswith("postgres://"):
            return "postgresql+psycopg://" + raw[len("postgres://") :]
        if raw.startswith("postgresql://") and "+psycopg" not in raw:
            return "postgresql+psycopg://" + raw[len("postgresql://") :]
        return raw

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, value: Union[str, List[str]]) -> List[str]:
        if isinstance(value, str):
            stripped = value.strip()
            if stripped.startswith("["):
                return json.loads(stripped)
            return [origin.strip() for origin in stripped.split(",") if origin.strip()]
        return value


settings = Settings()

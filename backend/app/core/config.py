"""Central configuration using Pydantic Settings."""

import json
from typing import List, Optional, Union

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Krishi-Kishan API"
    APP_ENV: str = "development"
    VERSION: str = "0.1.0"
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = "sqlite:///./krishi_kishan.db"
    SECRET_KEY: str = "dev-only-change-before-production"
    BACKEND_CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    DATA_GOV_IN_API_KEY: Optional[str] = None
    DATA_GOV_IN_MARKET_RESOURCE_ID: str = "9ef84268-d588-465a-a308-a864a43d0070"

    # AI Provider (Groq)
    GROQ_API_KEY: Optional[str] = None
    GROQ_TEXT_MODEL: str = "llama-3.3-70b-versatile"
    GROQ_VISION_MODEL: str = "meta-llama/llama-4-scout-17b-16e-instruct"
    AI_REQUEST_TIMEOUT: float = 30.0
    AI_MAX_IMAGE_SIZE_MB: int = 5

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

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

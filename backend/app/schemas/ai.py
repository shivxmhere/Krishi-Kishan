"""Pydantic schemas for AI Crop Doctor and Krishi AI Assistant."""

from typing import List, Literal, Optional

from pydantic import BaseModel, Field, field_validator

AIServiceReason = Literal[
    "api_key_missing",
    "provider_timeout",
    "provider_error",
    "invalid_response",
    "network_error",
]


SupportedAILanguage = Literal["en", "hi"]
AIPersona = Literal["krishi_ai", "bavanya"]


class AIChatContext(BaseModel):
    farmer_name: Optional[str] = Field(default=None, max_length=80)
    location: Optional[str] = Field(default=None, max_length=120)
    crops: List[str] = Field(default_factory=list, max_length=12)
    active_page: Optional[str] = Field(default=None, max_length=40)


class ChatHistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=1200)

    @field_validator("content")
    @classmethod
    def strip_content(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("History message content cannot be empty.")
        return cleaned


class AIChatRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=600)
    history: List[ChatHistoryMessage] = Field(default_factory=list, max_length=12)
    language: SupportedAILanguage = "en"
    persona: AIPersona = "krishi_ai"
    context: Optional[AIChatContext] = None

    @field_validator("message")
    @classmethod
    def strip_message(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Message must be at least 2 characters.")
        return cleaned


class AIChatResponse(BaseModel):
    status: Literal["ok", "unavailable"]
    source: Literal["groq_ai"] = "groq_ai"
    reason: Optional[AIServiceReason] = None
    message: Optional[str] = None
    topic_label: Optional[str] = None
    direct_answer: Optional[str] = None
    practical_steps: List[str] = Field(default_factory=list)
    precautions: List[str] = Field(default_factory=list)
    follow_up_question: Optional[str] = None
    kvk_reminder: Optional[str] = None


class CropAnalysisResponse(BaseModel):
    status: Literal["ok", "unavailable"]
    source: Literal["groq_ai"] = "groq_ai"
    reason: Optional[AIServiceReason] = None
    message: Optional[str] = None
    crop: Optional[str] = None
    image_analysed: bool = False
    crop_identification: Optional[str] = None
    affected_part: Optional[str] = None
    what_is_this: Optional[str] = None
    visible_observations: Optional[str] = None
    why_is_this_happening: Optional[str] = None
    possible_causes: List[str] = Field(default_factory=list)
    confidence_note: Optional[str] = None
    how_can_it_get_better: Optional[str] = None
    immediate_actions: List[str] = Field(default_factory=list)
    preventive_measures: List[str] = Field(default_factory=list)
    kvk_consultation: Optional[str] = None

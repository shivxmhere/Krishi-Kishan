"""AI endpoints for Crop Doctor and Krishi AI Assistant."""

from typing import Optional

from fastapi import APIRouter, File, Form, HTTPException, UploadFile, status

from app.schemas.ai import (
    AIChatRequest,
    AIChatResponse,
    CropAnalysisResponse,
    SupportedAILanguage,
)
from app.services.ai_text_service import generate_krishi_chat_reply
from app.services.ai_vision_service import (
    analyze_crop_issue,
    validate_uploaded_image_bytes,
)

router = APIRouter()


@router.post(
    "/chat",
    response_model=AIChatResponse,
    summary="Ask Krishi AI Assistant",
)
async def ai_chat(payload: AIChatRequest) -> AIChatResponse:
    """Generate an agricultural guidance response using the configured Groq text model."""
    return await generate_krishi_chat_reply(payload)


@router.post(
    "/crop-analysis",
    response_model=CropAnalysisResponse,
    summary="Analyze crop photograph and symptoms",
)
async def ai_crop_analysis(
    crop: str = Form(..., min_length=2, max_length=60),
    growth_stage: Optional[str] = Form(default=None, max_length=80),
    location: Optional[str] = Form(default=None, max_length=100),
    symptoms: Optional[str] = Form(default=None, max_length=600),
    language: SupportedAILanguage = Form(default="en"),
    image: Optional[UploadFile] = File(default=None),
) -> CropAnalysisResponse:
    """Validate crop inputs and optional image, then run AI vision/text analysis."""
    cleaned_crop = crop.strip()
    if len(cleaned_crop) < 2:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Crop name is required.",
        )

    cleaned_symptoms = symptoms.strip() if symptoms else ""
    if image is None and len(cleaned_symptoms) < 8:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Provide either a crop photograph or a symptom description (at least 8 characters).",
        )

    image_bytes: Optional[bytes] = None
    image_mime: Optional[str] = None

    if image is not None:
        image_bytes = await image.read()
        valid, detected_mime, error_msg = validate_uploaded_image_bytes(image_bytes)
        if not valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error_msg or "Invalid uploaded image.",
            )
        image_mime = detected_mime

    return await analyze_crop_issue(
        crop=cleaned_crop,
        growth_stage=growth_stage,
        location=location,
        symptoms=cleaned_symptoms,
        image_bytes=image_bytes,
        image_mime=image_mime,
        language=language,
    )

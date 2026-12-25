"""Vision and symptom analysis service for AI Crop Doctor."""

import base64
from typing import Any, Dict, List, Optional, Tuple

from app.core.config import settings
from app.schemas.ai import CropAnalysisResponse
from app.services.ai_client import (
    call_gemini_vision_completion,
    call_groq_chat_completion,
    parse_json_object,
)

CROP_DOCTOR_SYSTEM_PROMPT = """You are an agricultural crop-inspection assistant helping farmers review leaf and plant symptoms.
Respond ONLY with a valid JSON object matching this exact schema:
{
  "crop_identification": "Brief crop/plant identification or confirmation based on input",
  "visible_observations": "Objective summary of visible symptoms or reported observations",
  "possible_causes": ["Possible cause 1...", "Possible cause 2..."],
  "confidence_note": "Clear explanation of confidence and uncertainty from photo/text alone",
  "immediate_actions": ["Safe immediate field action 1...", "Action 2..."],
  "preventive_measures": ["Preventive measure 1...", "Measure 2..."],
  "kvk_consultation": "Clear guidance on when to consult a KVK or agricultural expert for confirmation"
}

Strict safety rules:
- NEVER claim certainty from a photograph alone or invent a definitive disease diagnosis.
- Clearly distinguish visible symptoms from possible causes.
- If the image is unclear or details are insufficient, ask for clearer photos or more field context in confidence_note.
- NEVER invent chemical dosages, brand names, or unsafe pesticide combinations.
- NEVER claim any treatment guarantees recovery.
- Always explain when laboratory testing or a local Krishi Vigyan Kendra (KVK) expert examination is necessary.
"""


def detect_image_mime_from_bytes(data: bytes) -> Optional[str]:
    """Verify actual image magic bytes for JPEG, PNG, or WEBP."""
    if len(data) < 12:
        return None
    if data[:3] == b"\xff\xd8\xff":
        return "image/jpeg"
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    return None


def validate_uploaded_image_bytes(data: bytes) -> Tuple[bool, Optional[str], Optional[str]]:
    """Validate non-empty size, max size limit, and magic header bytes."""
    if not data:
        return False, None, "Uploaded image file is empty."

    max_bytes = settings.AI_MAX_IMAGE_SIZE_MB * 1024 * 1024
    if len(data) > max_bytes:
        return (
            False,
            None,
            f"Uploaded image exceeds the {settings.AI_MAX_IMAGE_SIZE_MB} MB limit.",
        )

    mime = detect_image_mime_from_bytes(data)
    if not mime:
        return (
            False,
            None,
            "Invalid or unsupported image content. Please upload a valid JPG, PNG, or WEBP image.",
        )

    return True, mime, None


def _as_string_list(value: Any, max_items: int = 4) -> List[str]:
    if not isinstance(value, list):
        return []
    return [str(item).strip() for item in value if str(item).strip()][:max_items]


async def analyze_crop_issue(
    *,
    crop: str,
    growth_stage: Optional[str],
    location: Optional[str],
    symptoms: Optional[str],
    image_bytes: Optional[bytes],
    image_mime: Optional[str],
    language: str = "en",
) -> CropAnalysisResponse:
    """Analyze crop photo and/or symptoms using Gemini vision or Groq text model."""
    language_instruction = (
        "Response language: HINDI (STRICTLY Devanagari script, हिन्दी देवनागरी लिपि). Write ALL JSON string values "
        "(crop_identification, visible_observations, possible_causes, confidence_note, immediate_actions, preventive_measures, kvk_consultation) "
        "strictly in Devanagari Hindi suitable for Indian farmers—NEVER use Romanized Hinglish—preserving scientific/crop names clearly where helpful. Keep all JSON keys in English."
        if language == "hi"
        else "Response language: ENGLISH. Write ALL JSON string values in clear, farmer-friendly English, even if the symptom description is in Hindi or Hinglish. Keep all JSON keys in English."
    )
    system_prompt = f"{CROP_DOCTOR_SYSTEM_PROMPT}\n\n{language_instruction}"

    context_lines = [
        f"Crop reported by farmer: {crop}",
        f"Growth stage: {growth_stage.strip() if growth_stage and growth_stage.strip() else 'Not specified'}",
        f"Location: {location.strip() if location and location.strip() else 'Not specified'}",
        f"Symptom description: {symptoms.strip() if symptoms and symptoms.strip() else 'No text description provided'}",
    ]
    user_prompt = "\n".join(context_lines)

    has_image = bool(image_bytes and image_mime)
    if has_image and image_bytes and image_mime:
        encoded = base64.b64encode(image_bytes).decode("ascii")
        if (settings.GEMINI_API_KEY or "").strip():
            result = await call_gemini_vision_completion(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                image_base64=encoded,
                image_mime=image_mime,
                temperature=0.25,
            )
        else:
            user_content: Any = [
                {"type": "text", "text": user_prompt},
                {
                    "type": "image_url",
                    "image_url": {"url": f"data:{image_mime};base64,{encoded}"},
                },
            ]
            result = await call_groq_chat_completion(
                model=settings.GROQ_VISION_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_content},
                ],
                temperature=0.25,
                max_tokens=900,
                expect_json=True,
            )
    else:
        result = await call_groq_chat_completion(
            model=settings.GROQ_TEXT_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.25,
            max_tokens=900,
            expect_json=True,
        )

    if not result.ok or not result.content:
        return CropAnalysisResponse(
            status="unavailable",
            reason=result.reason,
            message=result.error_message,
            crop=crop,
            image_analysed=False,
        )

    parsed = parse_json_object(result.content)
    if not parsed or not isinstance(parsed.get("visible_observations"), str):
        return CropAnalysisResponse(
            status="unavailable",
            reason="invalid_response",
            message="The AI model returned an unexpected format. Please retry.",
            crop=crop,
            image_analysed=False,
        )

    return CropAnalysisResponse(
        status="ok",
        crop=crop,
        image_analysed=has_image,
        crop_identification=str(parsed.get("crop_identification") or crop).strip(),
        visible_observations=parsed["visible_observations"].strip(),
        possible_causes=_as_string_list(parsed.get("possible_causes")),
        confidence_note=str(
            parsed.get("confidence_note")
            or "Visual assessment has inherent uncertainty and is not a definitive laboratory diagnosis."
        ).strip(),
        immediate_actions=_as_string_list(parsed.get("immediate_actions")),
        preventive_measures=_as_string_list(parsed.get("preventive_measures")),
        kvk_consultation=str(
            parsed.get("kvk_consultation")
            or "Consult your local Krishi Vigyan Kendra (KVK) or agricultural officer if symptoms spread or before applying treatments."
        ).strip(),
    )

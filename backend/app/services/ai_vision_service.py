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

CROP_DOCTOR_SYSTEM_PROMPT = """You are an agricultural crop-inspection assistant helping Indian farmers diagnose plant issues from a photograph (with optional context).
Respond ONLY with a valid JSON object matching this exact schema:
{
  "crop_identification": "Crop name identified from image/context, or 'Unidentified crop' if unclear",
  "affected_part": "Visible plant part affected (e.g. Leaves, Stem, Fruit, Whole plant), or null",
  "what_is_this": "Clear, simple 2-3 sentence summary of the likely disease, pest, nutrient deficiency, or physical damage, mentioning the affected crop and visible symptoms.",
  "visible_observations": "Objective description of what is visibly present on the plant/leaf in the photo.",
  "why_is_this_happening": "Simple 2-3 sentence explanation of the likely causes, including relevant weather, humidity, soil, irrigation, pest, or disease factors.",
  "possible_causes": ["Possible cause 1...", "Possible cause 2..."],
  "confidence_note": "Honest explanation of confidence level or uncertainty from the photo alone.",
  "how_can_it_get_better": "Clear 2-3 sentence overview of practical recovery, care, and follow-up monitoring.",
  "immediate_actions": ["Safe immediate field action 1...", "Action 2..."],
  "preventive_measures": ["Preventive measure 1...", "Measure 2..."],
  "kvk_consultation": "Clear guidance on when to consult a local Krishi Vigyan Kendra (KVK) or agricultural officer for confirmation."
}

Strict safety and honesty rules:
- Identify the visible crop and problem directly from the photograph even if no text description or crop name was provided.
- If the image is blurry, dark, too far away, or NOT a crop/plant, say so honestly in what_is_this and confidence_note and ask for a clearer close-up daylight photo. NEVER manufacture a crop disease diagnosis.
- NEVER claim 100% certainty from a photograph alone; clearly distinguish confirmed visual observations from possible causes.
- NEVER invent chemical pesticide dosages, brand names, or unsafe chemical combinations, and NEVER guarantee recovery.
- Keep language simple, warm, and practical for everyday farmers.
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
    crop: Optional[str],
    growth_stage: Optional[str],
    location: Optional[str],
    symptoms: Optional[str],
    image_bytes: Optional[bytes],
    image_mime: Optional[str],
    language: str = "en",
) -> CropAnalysisResponse:
    """Analyze crop photo and/or optional symptoms using Gemini vision or Groq text model."""
    language_instruction = (
        "Response language: HINDI (STRICTLY Devanagari script, हिन्दी देवनागरी लिपि). Write ALL JSON string values "
        "(crop_identification, affected_part, what_is_this, visible_observations, why_is_this_happening, possible_causes, confidence_note, how_can_it_get_better, immediate_actions, preventive_measures, kvk_consultation) "
        "strictly in Devanagari Hindi suitable for Indian farmers—NEVER use Romanized Hinglish—even if optional notes are in English or Hinglish. Keep all JSON keys in English."
        if language == "hi"
        else "Response language: ENGLISH. Write ALL JSON string values in clear, farmer-friendly English, even if optional notes are in Hindi or Hinglish. Keep all JSON keys in English."
    )
    system_prompt = f"{CROP_DOCTOR_SYSTEM_PROMPT}\n\n{language_instruction}"

    context_lines = [
        f"Crop reported by farmer: {crop if crop else 'Not specified (identify from photograph)'}",
        f"Growth stage: {growth_stage.strip() if growth_stage and growth_stage.strip() else 'Not specified'}",
        f"Location: {location.strip() if location and location.strip() else 'Not specified'}",
        f"Optional farmer note: {symptoms.strip() if symptoms and symptoms.strip() else 'None provided — diagnose from photograph.'}",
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
    if not parsed or not (
        isinstance(parsed.get("what_is_this"), str)
        or isinstance(parsed.get("visible_observations"), str)
    ):
        return CropAnalysisResponse(
            status="unavailable",
            reason="invalid_response",
            message="The AI model returned an unexpected format. Please retry.",
            crop=crop,
            image_analysed=False,
        )

    affected_part_raw = parsed.get("affected_part")
    return CropAnalysisResponse(
        status="ok",
        crop=crop,
        image_analysed=has_image,
        crop_identification=str(parsed.get("crop_identification") or crop or "Crop").strip(),
        affected_part=str(affected_part_raw).strip() if isinstance(affected_part_raw, str) and affected_part_raw.strip() else None,
        what_is_this=str(parsed.get("what_is_this") or parsed.get("visible_observations") or "").strip(),
        visible_observations=str(parsed.get("visible_observations") or parsed.get("what_is_this") or "").strip(),
        why_is_this_happening=str(parsed.get("why_is_this_happening") or "").strip() or None,
        possible_causes=_as_string_list(parsed.get("possible_causes")),
        confidence_note=str(
            parsed.get("confidence_note")
            or "Visual assessment has inherent uncertainty and is not a definitive laboratory diagnosis."
        ).strip(),
        how_can_it_get_better=str(parsed.get("how_can_it_get_better") or "").strip() or None,
        immediate_actions=_as_string_list(parsed.get("immediate_actions")),
        preventive_measures=_as_string_list(parsed.get("preventive_measures")),
        kvk_consultation=str(
            parsed.get("kvk_consultation")
            or "Consult your local Krishi Vigyan Kendra (KVK) or agricultural officer if symptoms spread or before applying treatments."
        ).strip(),
    )

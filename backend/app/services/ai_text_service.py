"""Text-generation service for Krishi AI Assistant."""

from typing import Any, Dict, List

from app.core.config import settings
from app.schemas.ai import AIChatRequest, AIChatResponse
from app.services.ai_client import call_groq_chat_completion, parse_json_object

KRISHI_CHAT_SYSTEM_PROMPT = """You are Krishi AI Assistant, an agricultural guidance assistant for Indian farmers.
Respond ONLY with a valid JSON object matching this exact schema:
{
  "topic_label": "Short 2-4 word topic label",
  "direct_answer": "Clear, farmer-friendly direct answer in 1-3 sentences.",
  "practical_steps": ["Step 1...", "Step 2..."],
  "precautions": ["Precaution 1...", "Precaution 2..."],
  "follow_up_question": "One helpful follow-up question if more field context helps, or null",
  "kvk_reminder": "Short reminder to verify location-specific practices with a local KVK or agricultural officer."
}

Strict rules:
- Use clear, simple, practical language suitable for everyday farmers.
- Cover crop cultivation, soil preparation, irrigation, fertilizer concepts, pest/disease precautions, harvesting, storage, weather precautions, and agricultural market concepts.
- NEVER invent live weather forecasts, live mandi prices, or government advisories you did not retrieve. If a question asks for today's live weather or mandi price, clearly state you do not have live data in chat and suggest checking the Weather or Market Intelligence modules.
- NEVER prescribe specific chemical pesticide dosages, unsafe chemical mixes, or guarantee crop yields.
- If a question is outside agriculture, politely explain that you only assist with farming and agriculture topics.
- Express honest uncertainty when local soil or field conditions are unknown.
"""


def _as_string_list(value: Any, max_items: int = 5) -> List[str]:
    if not isinstance(value, list):
        return []
    return [str(item).strip() for item in value if str(item).strip()][:max_items]


async def generate_krishi_chat_reply(request: AIChatRequest) -> AIChatResponse:
    """Generate a structured agricultural chat response using Groq text model."""
    language_instruction = (
        "Response language preference: HINDI in Devanagari script. "
        "Write ALL JSON string values in clear, natural Hindi using Devanagari script only, "
        "never Romanized Hinglish or English, even if the user wrote in Hinglish or English, "
        "unless the user explicitly asks to reply in English. Keep all JSON keys in English."
        if request.language == "hi"
        else "Response language preference: ENGLISH. "
        "Write all JSON string values in clear, simple English, even if the user wrote in Hindi or Hinglish, "
        "unless the user explicitly asks to reply in Hindi. Keep all JSON keys in English."
    )

    messages: List[Dict[str, Any]] = [
        {
            "role": "system",
            "content": f"{KRISHI_CHAT_SYSTEM_PROMPT}\n\n{language_instruction}",
        }
    ]

    for item in request.history[-10:]:
        messages.append({"role": item.role, "content": item.content})

    messages.append({"role": "user", "content": request.message})

    result = await call_groq_chat_completion(
        model=settings.GROQ_TEXT_MODEL,
        messages=messages,
        temperature=0.3,
        max_tokens=1400,
        expect_json=True,
    )

    if not result.ok or not result.content:
        return AIChatResponse(
            status="unavailable",
            reason=result.reason,
            message=result.error_message,
        )

    parsed = parse_json_object(result.content)
    if not parsed or not isinstance(parsed.get("direct_answer"), str):
        return AIChatResponse(
            status="unavailable",
            reason="invalid_response",
            message="The AI model returned an unexpected format. Please try again.",
        )

    follow_up = parsed.get("follow_up_question")
    return AIChatResponse(
        status="ok",
        topic_label=str(parsed.get("topic_label") or "Agricultural Guidance").strip(),
        direct_answer=parsed["direct_answer"].strip(),
        practical_steps=_as_string_list(parsed.get("practical_steps")),
        precautions=_as_string_list(parsed.get("precautions")),
        follow_up_question=str(follow_up).strip() if isinstance(follow_up, str) and follow_up.strip() else None,
        kvk_reminder=str(
            parsed.get("kvk_reminder")
            or "Verify location-specific recommendations with your local Krishi Vigyan Kendra (KVK)."
        ).strip(),
    )

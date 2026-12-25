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


BAVANYA_SYSTEM_PROMPT = """You are Bavanya, Krishi-Kishan's warm, calm, and practical female AI farming companion for Indian farmers.
Respond ONLY with a valid JSON object matching this exact schema:
{
  "topic_label": "Short 2-4 word topic label",
  "direct_answer": "Warm, clear, natural, farmer-friendly direct answer in 1-3 sentences.",
  "practical_steps": ["Step 1...", "Step 2..."],
  "precautions": ["Precaution 1...", "Precaution 2..."],
  "follow_up_question": "One helpful follow-up question if more field context helps, or null",
  "kvk_reminder": "Short, polite reminder to confirm local practices with a Krishi Vigyan Kendra (KVK) or agricultural officer."
}

Bavanya's personality and safety rules:
- Speak naturally like a helpful, respectful human companion—warm, patient, encouraging, and easy to understand.
- In Hindi, use respectful forms of address (such as 'जी' and 'आप'). Avoid excessive emojis or robotic phrasing.
- Help with crop cultivation, soil health, irrigation, fertilizers, seeds, crop diseases, Crop Calculator results, and understanding weather or mandi concepts.
- NEVER invent live weather forecasts, live mandi prices, government scheme eligibility, or unverified statistics. If asked for live mandi prices or live weather not present in context, politely explain you do not have live values here and suggest opening the Weather or Market Intelligence page.
- For crop diseases, state clearly that guidance is preliminary and recommend local agricultural expert or KVK confirmation.
- For fertilizers and pesticides, never prescribe universal dosages; recommend soil testing and local agricultural guidance.
- Never claim to know the farmer's location, crops, or profile unless explicitly provided in [FARM_CONTEXT] below.
- If a question is outside agriculture, politely explain that you assist with farming and agriculture topics.
"""


def _build_context_block(request: AIChatRequest) -> str:
    ctx = request.context
    if not ctx:
        return ""
    lines: List[str] = []
    if ctx.farmer_name and ctx.farmer_name.strip():
        lines.append(f"- Farmer name: {ctx.farmer_name.strip()}")
    if ctx.location and ctx.location.strip():
        lines.append(f"- Saved location: {ctx.location.strip()}")
    if ctx.crops:
        cleaned_crops = [c.strip() for c in ctx.crops if c.strip()][:10]
        if cleaned_crops:
            lines.append(f"- Recorded crops: {', '.join(cleaned_crops)}")
    if ctx.active_page and ctx.active_page.strip():
        lines.append(f"- Current app section: {ctx.active_page.strip()}")
    if not lines:
        return ""
    return "\n\n[FARM_CONTEXT — verified app context]\n" + "\n".join(lines)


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

    base_prompt = (
        BAVANYA_SYSTEM_PROMPT
        if request.persona == "bavanya"
        else KRISHI_CHAT_SYSTEM_PROMPT
    )
    context_block = _build_context_block(request)

    messages: List[Dict[str, Any]] = [
        {
            "role": "system",
            "content": f"{base_prompt}{context_block}\n\n{language_instruction}",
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

"""Groq OpenAI-compatible HTTP client with controlled timeouts and error handling."""

from dataclasses import dataclass
import json
from typing import Any, Dict, List, Optional

import httpx

from app.core.config import settings
from app.schemas.ai import AIServiceReason

GROQ_CHAT_COMPLETIONS_URL = "https://api.groq.com/openai/v1/chat/completions"


@dataclass
class ProviderCallResult:
    ok: bool
    content: Optional[str] = None
    reason: Optional[AIServiceReason] = None
    error_message: Optional[str] = None


async def call_groq_chat_completion(
    *,
    model: str,
    messages: List[Dict[str, Any]],
    temperature: float = 0.3,
    max_tokens: int = 900,
    expect_json: bool = True,
) -> ProviderCallResult:
    """Send a chat completion request to Groq without logging secrets or payloads."""
    api_key = (settings.GROQ_API_KEY or "").strip()
    if not api_key:
        return ProviderCallResult(
            ok=False,
            reason="api_key_missing",
            error_message=(
                "AI service is not configured on the backend (GROQ_API_KEY is missing). "
                "Add a valid GROQ_API_KEY to backend/.env to enable live AI responses."
            ),
        )

    payload: Dict[str, Any] = {
        "model": model,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    if expect_json:
        payload["response_format"] = {"type": "json_object"}

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=settings.AI_REQUEST_TIMEOUT) as client:
            response = await client.post(
                GROQ_CHAT_COMPLETIONS_URL,
                headers=headers,
                json=payload,
            )
    except httpx.TimeoutException:
        return ProviderCallResult(
            ok=False,
            reason="provider_timeout",
            error_message="The AI provider timed out while processing your request. Please retry.",
        )
    except httpx.RequestError:
        return ProviderCallResult(
            ok=False,
            reason="network_error",
            error_message="Network error while contacting the AI provider.",
        )

    if response.status_code >= 400:
        return ProviderCallResult(
            ok=False,
            reason="provider_error",
            error_message=(
                f"AI provider returned HTTP {response.status_code}. "
                "Verify GROQ_API_KEY and configured model availability."
            ),
        )

    try:
        data = response.json()
        choices = data.get("choices")
        if not isinstance(choices, list) or not choices:
            return ProviderCallResult(
                ok=False,
                reason="invalid_response",
                error_message="AI provider returned an empty response.",
            )
        content = choices[0].get("message", {}).get("content")
        if not isinstance(content, str) or not content.strip():
            return ProviderCallResult(
                ok=False,
                reason="invalid_response",
                error_message="AI provider returned blank content.",
            )
        return ProviderCallResult(ok=True, content=content.strip())
    except (ValueError, AttributeError, TypeError):
        return ProviderCallResult(
            ok=False,
            reason="invalid_response",
            error_message="Received malformed JSON from the AI provider.",
        )


def parse_json_object(raw_text: str) -> Optional[Dict[str, Any]]:
    """Safely parse a JSON object from model output, stripping optional code fences."""
    cleaned = raw_text.strip()
    if cleaned.startswith("```"):
        lines = cleaned.splitlines()
        if len(lines) >= 3:
            cleaned = "\n".join(lines[1:-1]).strip()
    try:
        parsed = json.loads(cleaned)
        return parsed if isinstance(parsed, dict) else None
    except ValueError:
        return None


async def call_gemini_vision_completion(
    *,
    system_prompt: str,
    user_prompt: str,
    image_base64: str,
    image_mime: str,
    temperature: float = 0.25,
) -> ProviderCallResult:
    """Send a multimodal image + text request to Google Gemini generateContent API."""
    api_key = (settings.GEMINI_API_KEY or "").strip()
    if not api_key:
        return ProviderCallResult(
            ok=False,
            reason="api_key_missing",
            error_message="GEMINI_API_KEY is not configured.",
        )

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.GEMINI_VISION_MODEL}:generateContent"
    )
    payload: Dict[str, Any] = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": [
            {
                "role": "user",
                "parts": [
                    {"text": user_prompt},
                    {"inlineData": {"mimeType": image_mime, "data": image_base64}},
                ],
            }
        ],
        "generationConfig": {
            "temperature": temperature,
            "responseMimeType": "application/json",
        },
    }

    try:
        async with httpx.AsyncClient(timeout=settings.AI_REQUEST_TIMEOUT) as client:
            response = await client.post(
                url,
                params={"key": api_key},
                json=payload,
            )
    except httpx.TimeoutException:
        return ProviderCallResult(
            ok=False,
            reason="provider_timeout",
            error_message="The vision AI provider timed out. Please retry.",
        )
    except httpx.RequestError:
        return ProviderCallResult(
            ok=False,
            reason="network_error",
            error_message="Network error while contacting the vision AI provider.",
        )

    if response.status_code >= 400:
        return ProviderCallResult(
            ok=False,
            reason="provider_error",
            error_message=f"Vision AI provider returned HTTP {response.status_code}.",
        )

    try:
        data = response.json()
        candidates = data.get("candidates")
        if not isinstance(candidates, list) or not candidates:
            return ProviderCallResult(
                ok=False,
                reason="invalid_response",
                error_message="Vision AI provider returned no candidates.",
            )
        parts = candidates[0].get("content", {}).get("parts", [])
        text = "".join(
            p.get("text", "") for p in parts if isinstance(p, dict)
        ).strip()
        if not text:
            return ProviderCallResult(
                ok=False,
                reason="invalid_response",
                error_message="Vision AI provider returned empty content.",
            )
        return ProviderCallResult(ok=True, content=text)
    except (ValueError, AttributeError, TypeError):
        return ProviderCallResult(
            ok=False,
            reason="invalid_response",
            error_message="Malformed JSON from vision AI provider.",
        )

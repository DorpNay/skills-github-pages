"""Fixed upstream registry for operator-managed OpenAI-compatible providers.

Provider URLs are code-owned constants. Request data can never choose an upstream host.
"""
from __future__ import annotations

from dataclasses import dataclass
import re
from typing import Any, Mapping


@dataclass(frozen=True)
class ManagedProvider:
    id: str
    label: str
    base_url: str
    env_key: str
    catalog_auth_required: bool = True


MANAGED_PROVIDERS: tuple[ManagedProvider, ...] = (
    ManagedProvider("groq", "Groq", "https://api.groq.com/openai/v1", "ALANDI_PROVIDER_GROQ_API_KEY"),
    ManagedProvider("gemini", "Google AI Studio", "https://generativelanguage.googleapis.com/v1beta/openai", "ALANDI_PROVIDER_GEMINI_API_KEY"),
    ManagedProvider("openrouter", "OpenRouter", "https://openrouter.ai/api/v1", "ALANDI_PROVIDER_OPENROUTER_API_KEY"),
    ManagedProvider("kilo", "Kilo AI Gateway", "https://ai-gateway.kilo.ai/api/v1", "ALANDI_PROVIDER_KILO_API_KEY", catalog_auth_required=False),
)
_PROVIDER_BY_ID = {provider.id: provider for provider in MANAGED_PROVIDERS}
_MODEL_ID = re.compile(r"[A-Za-z0-9][A-Za-z0-9._:/-]{0,255}")


def provider_by_id(provider_id: str) -> ManagedProvider | None:
    return _PROVIDER_BY_ID.get(provider_id)


def public_provider_catalog(keys: Mapping[str, str]) -> dict[str, Any]:
    """Expose readiness only. Never include keys, upstream URLs, or credential fragments."""
    return {
        "object": "list",
        "data": [
            {
                "id": provider.id,
                "label": provider.label,
                "mode": "managed",
                "configured": bool(keys.get(provider.id)),
                "capabilities": ["models", "chat.completions"],
            }
            for provider in MANAGED_PROVIDERS
        ],
    }


def normalize_model_catalog(payload: object) -> list[dict[str, str]]:
    """Reduce an upstream catalog to bounded, safe OpenAI model records."""
    if not isinstance(payload, dict) or not isinstance(payload.get("data"), list):
        return []
    models: list[dict[str, str]] = []
    seen: set[str] = set()
    for item in payload["data"][:1000]:
        if not isinstance(item, dict):
            continue
        model_id = item.get("id")
        if not isinstance(model_id, str) or not _MODEL_ID.fullmatch(model_id) or model_id in seen:
            continue
        seen.add(model_id)
        owner = item.get("owned_by")
        models.append({
            "id": model_id,
            "object": "model",
            "owned_by": owner[:80] if isinstance(owner, str) else "provider",
        })
        if len(models) >= 500:
            break
    return models

"""Conservative prompt and synthesis budgets for local AgentRun calls."""
from __future__ import annotations

import math
import re

_CYRILLIC = re.compile(r"[\u0400-\u052F]")
_CJK = re.compile(r"[\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]")
_TRUNCATION_MARKER = "\n\n[… средняя часть контекста сокращена по бюджету окна …]\n\n"


class PromptBudgetError(ValueError):
    """The required instructions and output reserve cannot fit the model context."""


def estimate_tokens(text: str) -> int:
    """Heuristic estimate only; exact accounting requires the provider tokenizer."""
    if not isinstance(text, str):
        raise TypeError("text must be a string")
    if not text:
        return 0
    cyrillic = len(_CYRILLIC.findall(text))
    cjk = len(_CJK.findall(text))
    other = max(0, len(text) - cyrillic - cjk)
    return math.ceil(cyrillic / 2.3 + cjk / 1.2 + other / 3.2)


def fit_prompt(
    system: str, user: str, *, num_ctx: int, num_predict: int, margin: float = 0.86
) -> tuple[str, dict[str, int | bool]]:
    """Preserve trusted instructions and both task boundaries while trimming the middle."""
    if not isinstance(system, str) or not isinstance(user, str):
        raise TypeError("system and user prompts must be strings")
    if isinstance(num_ctx, bool) or not isinstance(num_ctx, int) or num_ctx < 256:
        raise PromptBudgetError("model context must be an integer of at least 256 tokens")
    if isinstance(num_predict, bool) or not isinstance(num_predict, int) or num_predict < 1:
        raise PromptBudgetError("reserved output tokens must be positive")
    if isinstance(margin, bool) or not isinstance(margin, (int, float)) or not 0.5 <= margin <= 0.98:
        raise PromptBudgetError("context safety margin must be between 0.5 and 0.98")

    budget = int(num_ctx * margin) - num_predict
    system_tokens = estimate_tokens(system)
    user_budget = budget - system_tokens
    if user_budget < 64:
        raise PromptBudgetError("trusted system instructions leave insufficient room for the task")

    original_tokens = estimate_tokens(user)
    if original_tokens <= user_budget:
        return user, {
            "budget_tokens": budget,
            "system_estimated_tokens": system_tokens,
            "user_estimated_tokens": original_tokens,
            "original_user_chars": len(user),
            "kept_user_chars": len(user),
            "user_trimmed": False,
        }

    def candidate(keep_chars: int) -> str:
        if keep_chars >= len(user):
            return user
        if keep_chars <= 0:
            return _TRUNCATION_MARKER.strip()
        head_chars = max(1, int(keep_chars * 0.35))
        tail_chars = max(0, keep_chars - head_chars)
        tail = user[-tail_chars:] if tail_chars else ""
        return user[:head_chars] + _TRUNCATION_MARKER + tail

    low, high = 0, len(user)
    while low < high:
        middle = (low + high + 1) // 2
        if estimate_tokens(candidate(middle)) <= user_budget:
            low = middle
        else:
            high = middle - 1
    fitted = candidate(low)
    fitted_tokens = estimate_tokens(fitted)
    if fitted_tokens > user_budget or low < min(64, len(user)):
        raise PromptBudgetError("user context cannot fit without losing the task boundary")

    return fitted, {
        "budget_tokens": budget,
        "system_estimated_tokens": system_tokens,
        "user_estimated_tokens": fitted_tokens,
        "original_user_chars": len(user),
        "kept_user_chars": low,
        "user_trimmed": True,
    }


def waterfill_char_budgets(lengths: list[int], total_chars: int) -> list[int]:
    """Allocate a shared character budget without wasting space on shorter reports."""
    if (
        not isinstance(lengths, list) or not lengths
        or any(isinstance(value, bool) or not isinstance(value, int) or value < 0 for value in lengths)
        or isinstance(total_chars, bool) or not isinstance(total_chars, int) or total_chars < 0
    ):
        raise ValueError("report lengths and total_chars must be non-negative integers")
    allocations = [0] * len(lengths)
    remaining = total_chars
    order = sorted(range(len(lengths)), key=lambda index: (lengths[index], index))
    for position, index in enumerate(order):
        fair_share = remaining // (len(order) - position)
        allocations[index] = min(lengths[index], fair_share)
        remaining -= allocations[index]
    return allocations


def clip_head_tail(text: str, limit: int, marker: str) -> str:
    """Retain report framing and conclusions when clipping to a character budget."""
    if not isinstance(text, str) or isinstance(limit, bool) or not isinstance(limit, int) or limit < 0:
        raise ValueError("text and limit are invalid")
    if len(text) <= limit:
        return text
    if not isinstance(marker, str) or len(marker) >= limit:
        raise ValueError("truncation marker must be shorter than the report budget")
    keep = limit - len(marker)
    head = max(1, int(keep * 0.35))
    tail = keep - head
    return text[:head] + marker + (text[-tail:] if tail else "")

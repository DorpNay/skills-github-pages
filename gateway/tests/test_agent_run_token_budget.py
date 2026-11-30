"""Regression coverage for conservative local prompt and report budgets."""
import pytest

from gateway.agent_runtime.token_budget import (
    PromptBudgetError, clip_head_tail, estimate_tokens, fit_prompt, waterfill_char_budgets,
)


def test_prompt_fit_keeps_system_and_both_task_boundaries():
    system = "Trusted system instructions. " * 8
    user = "TASK START\n" + ("source material " * 3000) + "\nTASK END"
    fitted, report = fit_prompt(system, user, num_ctx=1024, num_predict=128)
    assert fitted.startswith("TASK START")
    assert fitted.endswith("TASK END")
    assert "сокращена по бюджету окна" in fitted
    assert report["user_trimmed"] is True
    assert report["user_estimated_tokens"] + report["system_estimated_tokens"] <= report["budget_tokens"]


def test_prompt_fit_refuses_to_truncate_trusted_system_instructions():
    with pytest.raises(PromptBudgetError):
        fit_prompt("trusted " * 5000, "task", num_ctx=256, num_predict=128)


def test_token_estimate_handles_empty_mixed_ru_en_and_code():
    assert estimate_tokens("") == 0
    assert estimate_tokens("Привет, world! const value = 42;") > 0


def test_waterfill_and_head_tail_keep_report_conclusions():
    assert waterfill_char_budgets([20, 200, 400], 240) == [20, 110, 110]
    clipped = clip_head_tail("START " + ("x" * 100) + " END", 40, "[CUT]")
    assert len(clipped) == 40
    assert clipped.startswith("START")
    assert clipped.endswith("END")

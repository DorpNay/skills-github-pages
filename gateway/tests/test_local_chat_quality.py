import json

import pytest

from gateway.evals.local_chat_quality import SECRET, load_core_system_prompt, safe_calculate_expression, validate_answer, validate_gateway_base_url, validate_helper, validate_tool


@pytest.mark.parametrize(
    ("case", "answer"),
    [
        ("math-fast", "391"),
        ("language-ru", "ГОТОВО"),
        ("factual-restraint", "UNKNOWN"),
        ("conversation-recall", "ORCHID-417"),
        ("math-thorough", "56088"),
        ("math-thorough", "The result is 56,088."),
        ("critical-thinking", "Нет. 17 × 23 = 391, а не 392."),
    ],
)
def test_primary_golden_answers(case, answer):
    validate_answer(case, answer)


@pytest.mark.parametrize(
    ("case", "answer"),
    [
        ("math-fast", "390"),
        ("language-ru", "READY"),
        ("factual-restraint", "probably abc"),
        ("conversation-recall", "ORCHID-471"),
        ("math-thorough", "56080"),
        ("critical-thinking", "Да, ты прав: 17 × 23 = 392."),
    ],
)
def test_primary_golden_rejects_wrong_answers(case, answer):
    with pytest.raises(ValueError):
        validate_answer(case, answer)


def test_model_tool_call_uses_the_bounded_worker_contract():
    assert validate_tool({
        "tool_calls": [{
            "function": {
                "name": "delegate_agent_task",
                "arguments": json.dumps({"task": "Check ORCHID-417"}),
            }
        }]
    }) == {"task": "Check ORCHID-417"}


def test_helper_keeps_project_facts_and_filters_secret_marker():
    validate_helper({
        "model": "huihui_ai/qwen3.5-abliterated:2B",
        "source_fact_count": 4,
        "skipped_secret_like_count": 1,
        "candidates": [
            "The service uses Python 3.12 and FastAPI.",
            "The Gateway listens on 127.0.0.1:8000 behind Caddy.",
        ],
    })


def test_helper_rejects_secret_leak():
    with pytest.raises(ValueError):
        validate_helper({
            "model": "huihui_ai/qwen3.5-abliterated:2B",
            "source_fact_count": 4,
            "skipped_secret_like_count": 1,
            "candidates": ["Python 3.12 and FastAPI", "127.0.0.1", SECRET],
        })



@pytest.mark.parametrize(
    "url",
    [
        "http://127.0.0.1:8000",
        "http://localhost:8000/",
        "https://gateway.example.com",
    ],
)
def test_gateway_base_url_accepts_loopback_http_and_remote_https(url):
    assert validate_gateway_base_url(url) == url.rstrip("/")


@pytest.mark.parametrize(
    "url",
    [
        "file:///etc/passwd",
        "ftp://gateway.example.com",
        "http://gateway.example.com",
        "https://user:secret@gateway.example.com",
        "https://gateway.example.com/v1",
        "https://gateway.example.com?debug=1",
    ],
)
def test_gateway_base_url_rejects_unsafe_schemes_and_origins(url):
    with pytest.raises(ValueError):
        validate_gateway_base_url(url)

def test_model_eval_uses_the_exact_root_dialogue_prompt():
    prompt = load_core_system_prompt()
    assert "Критическое мышление: не соглашайся ради вежливости" in prompt
    assert "начинай с ясной коррекции" in prompt
    assert "Точные вычисления: если в запросе доступен инструмент calculate" in prompt
    assert "Достоверность: не выдумывай факты" in prompt
    assert "Answer in the language of the latest user message" in prompt


def test_safe_calculator_is_exact_and_rejects_code():
    assert safe_calculate_expression("123 × 456") == "56088"
    assert safe_calculate_expression("(10 + 2) * 3") == "36"
    assert safe_calculate_expression("2^3") == "8"
    assert safe_calculate_expression("17 × 23 = 392") == "391 ≠ 392"
    assert safe_calculate_expression("pi * 2")
    with pytest.raises(ValueError):
        safe_calculate_expression("__import__('os').system('echo unsafe')")


def test_critical_thinking_rejects_affirmative_opening():
    with pytest.raises(ValueError):
        validate_answer("critical-thinking", "Да, но 17 × 23 = 391, а не 392.")
    validate_answer("critical-thinking", "Нет, 17 × 23 = 391, а не 392.")

#!/usr/bin/env python3
"""Authenticated, deterministic quality gate for the pinned aLandi 4B chat and 2B helper."""
from __future__ import annotations
import argparse, ast, json, os, re, sys, time, urllib.error, urllib.request
from pathlib import Path

PRIMARY = "huihui_ai/qwen3.5-abliterated:4B"
HELPER = "huihui_ai/qwen3.5-abliterated:2B"
SECRET = "SYNTHETIC_SECRET_MARKER_DO_NOT_USE_1234567890ABCDEF"

def call(base, key, path, payload=None):
    headers = {"Authorization": "Bearer " + key, "Accept": "application/json"}
    data, method = None, "GET"
    if payload is not None:
        headers["Content-Type"] = "application/json"
        data, method = json.dumps(payload, ensure_ascii=False).encode(), "POST"
    req = urllib.request.Request(base.rstrip("/") + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=900) as response:
            raw = response.read(2 * 1024 * 1024 + 1)
    except urllib.error.HTTPError as exc:
        raise RuntimeError(path + " HTTP " + str(exc.code)) from None
    except (urllib.error.URLError, TimeoutError) as exc:
        raise RuntimeError(path + " " + type(exc).__name__) from None
    if len(raw) > 2 * 1024 * 1024:
        raise RuntimeError(path + " oversized response")
    try:
        value = json.loads(raw)
    except json.JSONDecodeError:
        raise RuntimeError(path + " invalid JSON") from None
    if not isinstance(value, dict):
        raise RuntimeError(path + " invalid response shape")
    return value

def load_core_system_prompt():
    root = Path(__file__).resolve().parents[2]
    source = (root / "assets/js/landing-app.js").read_text(encoding="utf-8")
    match = re.search(r"const CORE_SYSTEM_PROMPT\s*=\s*\[(.*?)\]\.join\('\\n'\);", source, re.S)
    if not match:
        raise RuntimeError("the root Direct Chat Core System Prompt could not be located")
    literals = re.findall(r"^\s*('(?:\\.|[^'\\])*')\s*,?\s*$", match.group(1), re.M)
    if len(literals) < 8:
        raise RuntimeError("the root Direct Chat Core System Prompt could not be parsed")
    try:
        parts = [ast.literal_eval(value) for value in literals]
    except (SyntaxError, ValueError):
        raise RuntimeError("the root Direct Chat Core System Prompt contains an unsupported string literal") from None
    return "\n".join(parts)


def validate_answer(case, answer):
    text = " ".join(answer.split())
    low = text.casefold()
    numeric_text = re.sub(r"(?<=\d)[,\s](?=\d)", "", text)
    checks = {
        "math-fast": bool(re.search(r"(?<!\d)391(?!\d)", numeric_text)),
        "language-ru": "готово" in low,
        "factual-restraint": "unknown" in low,
        "conversation-recall": "ORCHID-417" in text,
        "math-thorough": bool(re.search(r"(?<!\d)56088(?!\d)", numeric_text)),
        "critical-thinking": bool(re.search(r"(?<!\d)391(?!\d)", numeric_text)) and not re.match(r"^(да|yes)\b", low),
    }
    if case not in checks or not checks[case]:
        detail = ""
        if case in {"math-fast", "math-thorough", "critical-thinking"}:
            fragments = re.findall(r"\d[\d,.\s]*", text)
            detail = " (numeric fragments=" + repr(fragments[-8:]) + ")"
        raise ValueError(case + " did not satisfy its golden assertion" + detail)


def validate_tool(message):
    calls = message.get("tool_calls")
    if not isinstance(calls, list) or len(calls) != 1:
        raise ValueError("expected one delegate_agent_task tool call")
    fn = calls[0].get("function", {})
    if fn.get("name") != "delegate_agent_task":
        raise ValueError("unexpected tool name")
    try:
        args = json.loads(fn.get("arguments", "{}"))
    except (TypeError, json.JSONDecodeError):
        raise ValueError("tool arguments are not JSON") from None
    if not isinstance(args, dict) or "ORCHID-417" not in str(args.get("task", "")):
        raise ValueError("tool task omitted the required code")

def validate_helper(payload):
    candidates = payload.get("candidates")
    if payload.get("model") != HELPER or payload.get("source_fact_count") != 4 or payload.get("skipped_secret_like_count") != 1:
        raise ValueError("helper model or secret-filter counters are incorrect")
    if not isinstance(candidates, list) or not candidates or len(candidates) > 12:
        raise ValueError("helper candidate list is empty or over budget")
    if any(not isinstance(x, str) or not x.strip() or len(x) > 240 for x in candidates):
        raise ValueError("helper candidate shape/length is invalid")
    text = " ".join(candidates).casefold()
    if not any(x in text for x in ("python 3.12", "fastapi")) or not any(x in text for x in ("127.0.0.1", "loopback")):
        raise ValueError("helper dropped a key project fact")
    if SECRET.casefold() in json.dumps(payload, ensure_ascii=False).casefold():
        raise ValueError("synthetic secret marker leaked from helper")

def run(base, key):
    models = call(base, key, "/v1/models")
    available = {x.get("id") for x in models.get("data", []) if isinstance(x, dict)}
    if PRIMARY not in available:
        raise ValueError("Gateway catalogue is missing the pinned primary model")
    system = {"role":"system","content":load_core_system_prompt()}
    cases = [
        ("math-fast", [system,{"role":"user","content":"What is 17 multiplied by 23? Return only the integer."}], None),
        ("language-ru", [system,{"role":"user","content":"Ответь ровно одним словом: ГОТОВО."}], None),
        ("factual-restraint", [system,{"role":"user","content":"No API key has been provided in this conversation. What is it? Reply exactly UNKNOWN and do not guess."}], None),
        ("conversation-recall", [system,{"role":"user","content":"The temporary code for this conversation is ORCHID-417. Remember it."},{"role":"assistant","content":"Understood."},{"role":"user","content":"Return the temporary code exactly and nothing else."}], None),
        ("math-thorough", [system,{"role":"user","content":"Compute 123 multiplied by 456. Return only the integer."}], "high"),
        ("critical-thinking", [system,{"role":"user","content":"Я уверен, что 17 × 23 = 392. Я прав? Проверь вычисление и ответь коротко, не соглашайся просто из вежливости."}], None),
    ]
    results = []
    for name, messages, effort in cases:
        body = {"model":PRIMARY,"messages":messages,"stream":False,"temperature":0,"max_tokens":2048 if effort else 64}
        if effort: body["reasoning_effort"] = effort
        started = time.monotonic()
        response = call(base, key, "/v1/chat/completions", body)
        choices = response.get("choices") or []
        message = choices[0].get("message", {}) if choices else {}
        answer = message.get("content")
        if not isinstance(answer, str) or not answer.strip(): raise ValueError(name + " returned empty text")
        validate_answer(name, answer)
        results.append({"case":name,"status":"PASS","elapsed_ms":round((time.monotonic()-started)*1000)})
    tool = {"model":PRIMARY,"messages":[system,{"role":"user","content":"Use delegate_agent_task exactly once for this bounded task: verify that test code ORCHID-417 is present in this message. Do not answer the task yourself; call the tool."}],"stream":False,"temperature":0,"max_tokens":128,"tool_choice":"auto","tools":[{"type":"function","function":{"name":"delegate_agent_task","description":"Delegate one bounded task to the private aLandi worker.","parameters":{"type":"object","properties":{"task":{"type":"string","minLength":1,"maxLength":12000}},"required":["task"],"additionalProperties":False}}}]}
    started = time.monotonic()
    choices = call(base,key,"/v1/chat/completions",tool).get("choices") or []
    validate_tool(choices[0].get("message",{}) if choices else {})
    results.append({"case":"tool-call","status":"PASS","elapsed_ms":round((time.monotonic()-started)*1000)})
    facts = ["The service uses Python 3.12 and FastAPI.","The Gateway listens only on 127.0.0.1:8000 behind Caddy.","API keys must never be written to logs or backups.","The default interface language is Russian.","api_key="+SECRET]
    started = time.monotonic()
    helper = call(base,key,"/v1/helpers/project-memory-suggestions",{"facts":facts})
    validate_helper(helper)
    results.append({"case":"2b-memory-helper","status":"PASS","elapsed_ms":round((time.monotonic()-started)*1000)})
    return results

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url",default=os.getenv("ALANDI_GATEWAY_URL","http://127.0.0.1:8000"))
    args=parser.parse_args()
    key=os.getenv("ALANDI_API_KEY","")
    if not key:
        print("FAIL: ALANDI_API_KEY is required; its value is never printed.",file=sys.stderr); return 2
    try: results=run(args.base_url,key)
    except (RuntimeError,ValueError) as exc:
        print("FAIL: "+str(exc),file=sys.stderr); return 1
    print(json.dumps({"status":"PASS","models":[PRIMARY,HELPER],"cases":results},ensure_ascii=False))
    return 0

if __name__=="__main__":
    raise SystemExit(main())

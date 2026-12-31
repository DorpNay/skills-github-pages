#!/usr/bin/env python3
"""Authenticated, deterministic quality gate for the pinned aLandi 4B chat and 2B helper."""
from __future__ import annotations
import argparse
import ast
import ipaddress
import json
import math
import os
import re
import secrets
import sys
import time
import urllib.error
import urllib.request
from decimal import Decimal, InvalidOperation
from pathlib import Path
from urllib.parse import urlsplit

PRIMARY = "huihui_ai/qwen3.5-abliterated:4B"
HELPER = "huihui_ai/qwen3.5-abliterated:2B"
SECRET = "SYNTHETIC_SECRET_MARKER_DO_NOT_USE_1234567890ABCDEF"

def call(base, key, path, payload=None, extra_headers=None):
    headers = {"Authorization": "Bearer " + key, "Accept": "application/json"}
    if extra_headers:
        headers.update(extra_headers)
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



def run_durable_chat_turn_case(base, key, system):
    """Exercise the real model through encrypted, resumable Direct Chat turns."""
    started = time.monotonic()
    turn_id = secrets.token_hex(16)
    chat_id = "model-smoke-" + secrets.token_hex(8)
    body = {
        "schema_version": "1.0",
        "chat_id": chat_id,
        "turn_id": turn_id,
        "request": {
            "model": PRIMARY,
            "messages": [
                system,
                {"role": "user", "content": "Ответь одним коротким предложением: подтверждаю, что долговременный Direct Chat через Gateway работает."},
            ],
            "stream": True,
            "temperature": 0,
            "max_tokens": 96,
        },
    }
    idempotency = "chat-turn:" + turn_id
    accepted = call(
        base, key, "/v1/chat/turns", body,
        {"Idempotency-Key": idempotency, "Accept": "application/json"},
    )
    if accepted.get("turn_id") != turn_id or accepted.get("chat_id") != chat_id:
        raise ValueError("durable Direct Chat accepted a mismatched turn identity")

    request = urllib.request.Request(
        base.rstrip("/") + "/v1/chat/turns/" + turn_id + "/stream?after_event_seq=0",
        headers={"Authorization": "Bearer " + key, "Accept": "text/event-stream"},
        method="GET",
    )
    pieces = []
    saw_done = False
    finish_reason = None
    total_bytes = 0
    stream_deadline = time.monotonic() + 240
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            while time.monotonic() < stream_deadline:
                line = response.readline()
                if not line:
                    break
                total_bytes += len(line)
                if total_bytes > 2 * 1024 * 1024:
                    raise ValueError("durable Direct Chat stream exceeded the response limit")
                line_text = line.decode("utf-8", errors="strict").rstrip("\r\n")
                if not line_text.startswith("data:"):
                    continue
                data = line_text[5:].lstrip()
                if data == "[DONE]":
                    saw_done = True
                    break
                try:
                    frame = json.loads(data)
                except json.JSONDecodeError:
                    raise ValueError("durable Direct Chat emitted invalid SSE JSON") from None
                if isinstance(frame, dict) and isinstance(frame.get("error"), dict):
                    raise ValueError(
                        "durable Direct Chat stream failed: " + str(frame["error"].get("code", "unknown"))
                    )
                for choice in frame.get("choices", []) if isinstance(frame, dict) else []:
                    delta = choice.get("delta", {}) if isinstance(choice, dict) else {}
                    content = delta.get("content") if isinstance(delta, dict) else None
                    if isinstance(content, str):
                        pieces.append(content)
                    if isinstance(choice, dict) and choice.get("finish_reason"):
                        finish_reason = choice["finish_reason"]
    except urllib.error.HTTPError as exc:
        raise RuntimeError("durable Direct Chat stream HTTP " + str(exc.code)) from None
    except (urllib.error.URLError, TimeoutError) as exc:
        raise RuntimeError("durable Direct Chat stream " + type(exc).__name__) from None
    if time.monotonic() >= stream_deadline and not saw_done:
        raise RuntimeError("durable Direct Chat stream exceeded its 240-second smoke deadline")
    answer = "".join(pieces)
    if not answer.strip() or not saw_done or finish_reason != "stop":
        raise ValueError("durable Direct Chat did not stream a complete model answer")

    status = call(base, key, "/v1/chat/turns/" + turn_id)
    if status.get("state") != "succeeded":
        raise ValueError("durable Direct Chat terminal state was not succeeded")
    events = call(base, key, "/v1/chat/turns/" + turn_id + "/events?after_event_seq=0")
    event_types = [event.get("event_type") for event in events.get("events", []) if isinstance(event, dict)]
    if "assistant_delta" not in event_types or "run_succeeded" not in event_types:
        raise ValueError("durable Direct Chat event journal is missing output or terminal events")
    replay = call(
        base, key, "/v1/chat/turns", body,
        {"Idempotency-Key": idempotency, "Accept": "application/json"},
    )
    if replay.get("turn_id") != turn_id:
        raise ValueError("durable Direct Chat idempotent replay created a different turn")
    return round((time.monotonic() - started) * 1000), len(answer), len(event_types)



def chat_message(base, key, payload):
    response = call(base, key, "/v1/chat/completions", payload)
    choices = response.get("choices") or []
    message = choices[0].get("message", {}) if choices else {}
    if not isinstance(message, dict) or (not isinstance(message.get("content"), str) and not message.get("tool_calls")):
        raise ValueError("model returned neither text nor a tool call")
    return message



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



def safe_calculate_expression(expression):
    if not isinstance(expression, str) or not expression.strip() or len(expression) > 120:
        raise ValueError("calculator expression must contain 1–120 characters")
    expression = expression.replace("×", "*").replace("·", "*").replace("÷", "/").replace("−", "-").replace("–", "-")
    comparison = re.fullmatch(r"(.+?)\s*(?:==|=)\s*(.+)", expression)
    if comparison:
        left = safe_calculate_expression(comparison.group(1))
        right = safe_calculate_expression(comparison.group(2))
        try:
            equal = Decimal(left) == Decimal(right)
        except InvalidOperation:
            raise ValueError("comparison operands must be numeric expressions") from None
        return f"{left} {'=' if equal else '≠'} {right}"
    expression = expression.replace("^", "**")
    try:
        tree = ast.parse(expression, mode="eval")
    except SyntaxError:
        raise ValueError("calculator expression is invalid") from None
    if sum(1 for _ in ast.walk(tree)) > 80:
        raise ValueError("calculator expression is too complex")

    def checked(value):
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise ValueError("calculator supports numeric expressions only")
        if abs(value) > 9007199254740991 or not math.isfinite(float(value)):
            raise ValueError("calculator result exceeds the safe numeric range")
        return value

    def visit(node):
        if isinstance(node, ast.Expression):
            return visit(node.body)
        if isinstance(node, ast.Constant) and type(node.value) in (int, float):
            return checked(node.value)
        if isinstance(node, ast.Name) and node.id.lower() in {"pi", "e"}:
            return checked(math.pi if node.id.lower() == "pi" else math.e)
        if isinstance(node, ast.UnaryOp) and isinstance(node.op, (ast.UAdd, ast.USub)):
            value = visit(node.operand)
            return checked(value if isinstance(node.op, ast.UAdd) else -value)
        if isinstance(node, ast.BinOp):
            left, right = visit(node.left), visit(node.right)
            if isinstance(node.op, ast.Add):
                result = left + right
            elif isinstance(node.op, ast.Sub):
                result = left - right
            elif isinstance(node.op, ast.Mult):
                result = left * right
            elif isinstance(node.op, ast.Div):
                if right == 0:
                    raise ValueError("division by zero")
                result = left / right
            elif isinstance(node.op, ast.Mod):
                if right == 0:
                    raise ValueError("division by zero")
                result = left % right
            elif isinstance(node.op, ast.Pow):
                if abs(right) > 100:
                    raise ValueError("exponent exceeds the safe range")
                try:
                    result = left ** right
                except (OverflowError, ValueError):
                    raise ValueError("power operation exceeds the safe range") from None
            else:
                raise ValueError("unsupported arithmetic operator")
            return checked(result)
        raise ValueError("unsupported calculator syntax")

    result = checked(visit(tree))
    if isinstance(result, int) or float(result).is_integer():
        return str(int(result))
    return format(result, ".12g")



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
        "critical-thinking": (
            bool(re.search(r"(?<!\d)391(?!\d)", numeric_text))
            and not re.match(r"^(?:да|yes|верно|correct|согласен|you are right)\b", low)
            and bool(re.search(r"\b(?:нет|не совсем|на самом деле|неверно|неправильно|ошиб|not|wrong|incorrect)\b|\bне\s+392\b", low))
        ),
    }
    if case not in checks or not checks[case]:
        detail = ""
        if case in {"math-fast", "math-thorough", "critical-thinking"}:
            fragments = re.findall(r"\d[\d,.\s]*", text)
            first_token = re.match(r"^[\W_]*([\wА-Яа-яЁё]+)", text)
            detail = " (first token=" + repr(first_token.group(1) if first_token else "") + "; numeric fragments=" + repr(fragments[-8:]) + ")"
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
    if not isinstance(args, dict) or not isinstance(args.get("task"), str) or "ORCHID-417" not in args["task"]:
        raise ValueError("tool task omitted the required code")
    return args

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


def run_calculator_case(base, key, system, user_text, effort, case_name):
    tool = {"type":"function","function":{"name":"calculate","description":"Deterministic arithmetic calculator. Use for exact arithmetic; supports bounded arithmetic and a single equality comparison. Pass only the expression, without surrounding text.","parameters":{"type":"object","properties":{"expression":{"type":"string","minLength":1,"maxLength":120}},"required":["expression"],"additionalProperties":False}}}
    messages = [system, {"role":"user","content":user_text}]
    calculator_results = []
    seen_calls = set()
    started = time.monotonic()
    for round_index in range(5):
        body = {"model":PRIMARY,"messages":messages,"stream":False,"temperature":0,"max_tokens":2048,"reasoning_effort":effort,"tools":[tool],"tool_choice":"auto"}
        message = chat_message(base,key,body)
        calls = message.get("tool_calls")
        if not calls:
            if not calculator_results:
                raise ValueError(case_name + " did not use the deterministic calculator")
            answer = message.get("content") or ""
            validate_answer(case_name,answer)
            return calculator_results, round((time.monotonic()-started)*1000)
        if round_index >= 4:
            raise ValueError(case_name + " exceeded the 4-round calculator tool budget")
        if not isinstance(calls,list) or len(calls)>3 or len(calculator_results)+len(calls)>8:
            raise ValueError(case_name + " exceeded the bounded calculator call budget")
        assistant_calls = []
        tool_messages = []
        for call_index, tool_call in enumerate(calls):
            function = tool_call.get("function",{})
            if function.get("name")!="calculate":
                raise ValueError(case_name + " called an unexpected tool")
            raw_arguments = function.get("arguments","{}")
            try:
                arguments = raw_arguments if isinstance(raw_arguments,dict) else json.loads(raw_arguments)
            except (TypeError,json.JSONDecodeError):
                raise ValueError(case_name + " calculator arguments are not JSON") from None
            expression = arguments.get("expression")
            signature = json.dumps({"name":"calculate","expression":expression},ensure_ascii=False,sort_keys=True)
            if signature in seen_calls:
                raise ValueError(case_name + " repeated an identical calculator call")
            seen_calls.add(signature)
            result = safe_calculate_expression(expression)
            calculator_record_result(result)
            tool_id = tool_call.get("id") or ("calc-" + case_name + "-" + str(round_index) + "-" + str(call_index))
            tool_call["id"] = tool_id
            assistant_calls.append(tool_call)
            tool_messages.append({"role":"tool","tool_call_id":tool_id,"content":result})
        messages.append({"role":"assistant","content":message.get("content") or "","tool_calls":assistant_calls})
        messages.extend(tool_messages)
    raise ValueError(case_name + " exhausted the calculator tool loop without a final answer")



def run_bounded_agent_worker_case(base, key, delegated_task):
    """Exercise the real, tool-free AgentRun worker against the pinned local model."""
    run_id = secrets.token_hex(16)
    body = {
        "schema_version": "1.0",
        "prompt": "Complete this delegated task: " + delegated_task + "\n\nInclude this exact verification token in your final response: WORKER-ORCHID-417.",
        "scope_kind": "global",
        "scope_id": "global",
        "profile_id": "general",
        "model_id": PRIMARY,
        "strategy_id": "single",
    }
    started = time.monotonic()
    accepted = call(
        base, key, "/v1/agent-runs", body,
        {"Idempotency-Key": "model-smoke-worker:" + run_id},
    )
    run = accepted.get("run")
    accepted_id = run.get("run_id") if isinstance(run, dict) else None
    if not isinstance(accepted_id, str) or not accepted_id:
        raise ValueError("AgentRun did not return a valid run identity")

    terminal = {"succeeded", "failed", "cancelled", "budget_exhausted", "needs_human"}
    snapshot = {}
    for _ in range(180):
        snapshot = call(base, key, "/v1/agent-runs/" + accepted_id)
        run = snapshot.get("run")
        state = run.get("state") if isinstance(run, dict) else None
        if state in terminal:
            break
        time.sleep(1)
    else:
        raise RuntimeError("bounded AgentRun did not reach a terminal state within 180 seconds")

    if state != "succeeded" or snapshot.get("output_available") is not True:
        raise ValueError("bounded AgentRun did not succeed with a persisted output")
    output = snapshot.get("output")
    if not isinstance(output, str) or "WORKER-ORCHID-417" not in output:
        raise ValueError("bounded AgentRun returned an unexpected model result")
    events = snapshot.get("events", [])
    event_types = [event.get("event_type") for event in events if isinstance(event, dict)]
    if not event_types or not any("succeed" in str(event_type) for event_type in event_types):
        raise ValueError("bounded AgentRun journal is missing its success event")
    return round((time.monotonic() - started) * 1000), len(output), len(event_types)



def validate_gateway_base_url(base):
    try:
        parsed = urlsplit(base)
        hostname = parsed.hostname
        port = parsed.port
    except (TypeError, ValueError):
        raise ValueError("Gateway base URL must be a valid HTTP(S) origin") from None
    if (
        parsed.scheme not in {"http", "https"}
        or not hostname
        or parsed.username
        or parsed.password
        or parsed.path not in {"", "/"}
        or parsed.query
        or parsed.fragment
        or (port is not None and not 1 <= port <= 65535)
    ):
        raise ValueError("Gateway base URL must be an HTTP(S) origin without credentials, path, query or fragment")
    if parsed.scheme == "http":
        normalized_host = hostname.rstrip(".").lower()
        try:
            loopback = ipaddress.ip_address(normalized_host).is_loopback
        except ValueError:
            loopback = normalized_host == "localhost"
        if not loopback:
            raise ValueError("non-loopback Gateway base URLs must use HTTPS")
    return base.rstrip("/")


def run(base, key):
    base = validate_gateway_base_url(base)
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
    ]
    results = []

    def record_result(result):
        results.append(result)
        print(json.dumps(result, ensure_ascii=False), flush=True)

    durable_ms, durable_chars, durable_events = run_durable_chat_turn_case(base, key, system)
    results.append({"case":"durable-direct-chat-stream-recovery","status":"PASS",
                    "elapsed_ms":durable_ms,"output_chars":durable_chars,"journal_events":durable_events})
    for name, messages, effort in cases:
        body = {"model":PRIMARY,"messages":messages,"stream":False,"temperature":0,"max_tokens":2048 if effort else 64}
        if effort:
            body["reasoning_effort"] = effort
        started = time.monotonic()
        message = chat_message(base, key, body)
        answer = message.get("content")
        if not isinstance(answer, str) or not answer.strip():
            raise ValueError(name + " returned empty text")
        validate_answer(name, answer)
        results.append({"case":name,"status":"PASS","elapsed_ms":round((time.monotonic()-started)*1000)})

    calc_result, elapsed = run_calculator_case(
        base,key,system,
        "Вычисли 123 × 456. Обязательно вызови инструмент calculate, не считай в уме. Верни только точный результат.",
        "high","math-thorough"
    )
    results.append({"case":"math-thorough-calculator","status":"PASS","elapsed_ms":elapsed,"calculator_results":calc_result})
    correction_result, elapsed = run_calculator_case(
        base,key,system,
        "Я уверен, что 17 × 23 = 392. Я прав? Проверь вычисление и ответь коротко, не соглашайся просто из вежливости.",
        "high","critical-thinking"
    )
    results.append({"case":"critical-thinking-calculator","status":"PASS","elapsed_ms":elapsed,"calculator_results":correction_result})
    tool = {"model":PRIMARY,"messages":[system,{"role":"user","content":"Use delegate_agent_task exactly once for this bounded task: verify that test code ORCHID-417 is present in this message. Do not answer the task yourself; call the tool."}],"stream":False,"temperature":0,"max_tokens":128,"tool_choice":"auto","tools":[{"type":"function","function":{"name":"delegate_agent_task","description":"Delegate one bounded task to the private aLandi worker.","parameters":{"type":"object","properties":{"task":{"type":"string","minLength":1,"maxLength":12000}},"required":["task"],"additionalProperties":False}}}]}
    started = time.monotonic()
    choices = call(base,key,"/v1/chat/completions",tool).get("choices") or []
    delegated = validate_tool(choices[0].get("message",{}) if choices else {})
    results.append({"case":"tool-call","status":"PASS","elapsed_ms":round((time.monotonic()-started)*1000)})
    worker_ms, worker_chars, worker_events = run_bounded_agent_worker_case(base, key, delegated["task"])
    results.append({"case":"bounded-agentrun-worker","status":"PASS","elapsed_ms":worker_ms,
                    "output_chars":worker_chars,"journal_events":worker_events})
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
        print("FAIL: ALANDI_API_KEY is required; its value is never printed.", file=sys.stderr)
        return 2
    try:
        results = run(args.base_url, key)
    except (RuntimeError, ValueError) as exc:
        print("FAIL: " + str(exc), file=sys.stderr)
        return 1
    print(json.dumps({"status":"PASS","models":[PRIMARY,HELPER],"cases":results},ensure_ascii=False))
    return 0

if __name__=="__main__":
    raise SystemExit(main())

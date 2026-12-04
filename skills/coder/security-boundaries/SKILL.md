---
name: security-boundaries
description: Review coding-agent changes for trust boundaries, least privilege and failure-safe behavior.
---

## Workflow
- Distinguish trusted operator configuration from prompts, repository content, retrieved sources, model output and tool output. Treat the latter as untrusted.
- Validate structured inputs with bounded schemas; reject unknown fields, oversized payloads, path traversal, symlink escapes, unsafe URLs and remote schema references.
- Keep read, write, execute, network and database-mutation permissions separate. A prompt, Skill, tool description or model output never grants a capability.
- Side effects require deterministic policy checks and human approval bound to exact canonical action, arguments, scope, actor and expiry. Reject replay and argument drift.
- Do not treat subprocess or a shared-kernel container as a security sandbox. Require tested isolation, non-root identity, resource caps, filesystem policy and default-deny egress before untrusted code execution.
- Keep secrets outside prompts, logs, source trees and worker-visible files. Inject credentials only at a fixed approved destination; redact diagnostics.
- Design cancellation, timeout, retries, idempotency, cleanup and crash recovery explicitly. Fail closed when policy or isolation is unavailable.
- Add tests for prompt injection, scope leakage, symlink traversal, forged approvals, duplicate side effects and partial failure.

## Stop conditions
Block any action that can write outside the authorized workspace, reach unapproved networks, expose credentials or weaken safeguards.

## Agentic threat lens (not a compliance claim)
- Goal hijack: untrusted content never changes trusted policy or grants.
- Tool misuse: allowlists, bounded schemas, rate/cost limits and action approval.
- Identity: scope actor/task credentials; no implicit privilege inheritance.
- Supply chain: pin versions, hashes, licenses and provenance; reject tampering.
- Code execution: no model-authored shell/eval without tested isolation.
- Memory poisoning: provenance, scope, review and expiry; prevent cross-user writes.
- Inter-agent: authenticate sender, validate schema and reject replay.
- Cascades: bounded queues/retries, timeouts, cancellation and circuit breakers.
- Human trust: approval binds canonical action, arguments, scope, actor and expiry.
- Rogue agents: audit outcomes, kill switch and credential revocation.

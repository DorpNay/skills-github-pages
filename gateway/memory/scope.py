"""Strict scope-pair validation shared by scoped RAG retrieval operations."""
from __future__ import annotations

from dataclasses import dataclass
import re
from typing import Literal

MemoryScope = Literal["conversation", "project", "global"]
_SCOPE_ID = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._:/-]{0,159}$")


class ScopeError(ValueError):
    pass


@dataclass(frozen=True)
class ScopeRef:
    kind: MemoryScope
    scope_id: str

    @classmethod
    def parse(cls, kind: object, scope_id: object) -> "ScopeRef":
        if not isinstance(kind, str) or kind not in {"conversation", "project", "global"}:
            raise ScopeError("scope must be conversation, project, or global")
        if not isinstance(scope_id, str) or not _SCOPE_ID.fullmatch(scope_id):
            raise ScopeError("scope_id must be a 1–160 character ASCII identifier")

        if kind == "global" and scope_id != "global":
            raise ScopeError("global scope must use scope_id='global'")
        if kind != "global" and scope_id == "global":
            raise ScopeError("non-global scope cannot use the reserved global ID")
        return cls(kind=kind, scope_id=scope_id)

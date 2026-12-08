"""Fail-closed, metadata-only training resource preflight.

This module estimates a conservative memory/disk envelope. It never opens a
training dataset, downloads an artifact, starts a process, or launches training.
"""
from __future__ import annotations

import math
import os
import shutil
from dataclasses import dataclass
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class TrainingPreflightRequestV1(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)

    schema_version: Literal["1.0"] = "1.0"
    method: Literal["from_scratch", "sft", "lora", "qlora"]
    accelerator: Literal["cpu", "cuda"] = "cpu"
    parameter_count: int = Field(ge=1_000_000, le=20_000_000_000)
    trainable_parameter_count: int = Field(ge=1_000_000, le=20_000_000_000)
    hidden_size: int = Field(ge=64, le=32_768)
    num_layers: int = Field(ge=1, le=256)
    sequence_length: int = Field(ge=128, le=32_768)
    micro_batch_size: int = Field(ge=1, le=64)
    epochs: int = Field(ge=1, le=100)
    dataset_bytes: int = Field(ge=1, le=10_000_000_000_000)
    checkpoint_count: int = Field(ge=1, le=5)
    precision: Literal["fp32", "fp16", "bf16", "nf4"] = "bf16"

    @model_validator(mode="after")
    def validate_training_method(self) -> "TrainingPreflightRequestV1":
        if self.trainable_parameter_count > self.parameter_count:
            raise ValueError("trainable parameters cannot exceed total parameters")
        if self.method in {"from_scratch", "sft"} and self.trainable_parameter_count != self.parameter_count:
            raise ValueError("from-scratch and SFT plans must account for all trainable parameters")
        if self.method == "lora" and self.trainable_parameter_count >= self.parameter_count:
            raise ValueError("LoRA must declare fewer trainable than total parameters")
        if self.method == "qlora" and self.precision != "nf4":
            raise ValueError("QLoRA requires NF4 base-weight precision")
        if self.method != "qlora" and self.precision == "nf4":
            raise ValueError("NF4 precision is reserved for QLoRA")
        return self


@dataclass(frozen=True)
class HostResources:
    cpu_cores: int | None
    memory_available_bytes: int | None
    disk_available_bytes: int | None
    gpu_memory_available_bytes: int | None = None


def _positive_sysconf(name: str) -> int | None:
    try:
        value = int(os.sysconf(name))
        return value if value > 0 else None
    except (AttributeError, OSError, TypeError, ValueError):
        return None


def _read_cgroup_memory_available(cgroup_root: Path) -> int | None:
    """Return remaining cgroup memory when a finite v1/v2 limit is exposed.

    A finite limit with an unreadable usage counter is treated as zero available,
    never as the host's larger memory figure.
    """
    v2_limit = cgroup_root / "memory.max"
    v2_current = cgroup_root / "memory.current"
    v1_limit = cgroup_root / "memory" / "memory.limit_in_bytes"
    v1_current = cgroup_root / "memory" / "memory.usage_in_bytes"
    for limit_path, current_path, unlimited_threshold in (
        (v2_limit, v2_current, None),
        (v1_limit, v1_current, 1 << 60),
    ):
        try:
            raw_limit = limit_path.read_text(encoding="ascii").strip()
        except (OSError, PermissionError):
            continue
        if raw_limit == "max":
            continue
        try:
            limit = int(raw_limit)
        except ValueError:
            continue
        if limit <= 0 or (unlimited_threshold is not None and limit >= unlimited_threshold):
            continue
        try:
            current = int(current_path.read_text(encoding="ascii").strip())
        except (OSError, PermissionError, ValueError):
            return 0
        if current < 0:
            return 0
        return max(0, limit - current)
    return None


def probe_host_resources(storage_path: str, cgroup_root: str | Path = "/sys/fs/cgroup") -> HostResources:
    """Read available RAM conservatively, including container memory limits; GPU remains unverified."""
    cpu_cores = os.cpu_count()
    page_size = _positive_sysconf("SC_PAGE_SIZE")
    available_pages = _positive_sysconf("SC_AVPHYS_PAGES")
    host_memory_available = page_size * available_pages if page_size and available_pages else None
    cgroup_memory_available = _read_cgroup_memory_available(Path(cgroup_root))
    memory_available = (
        min(host_memory_available, cgroup_memory_available)
        if host_memory_available is not None and cgroup_memory_available is not None
        else cgroup_memory_available if cgroup_memory_available is not None
        else host_memory_available
    )

    candidate = Path(storage_path).expanduser().resolve()
    while not candidate.exists() and candidate.parent != candidate:
        candidate = candidate.parent
    try:
        disk_available = shutil.disk_usage(candidate).free
    except OSError:
        disk_available = None

    return HostResources(
        cpu_cores=cpu_cores if isinstance(cpu_cores, int) and cpu_cores > 0 else None,
        memory_available_bytes=memory_available,
        disk_available_bytes=disk_available,
        gpu_memory_available_bytes=None,
    )


def build_training_preflight(plan: TrainingPreflightRequestV1, host: HostResources) -> dict[str, object]:
    """Return a planning envelope, never a launch authorization."""
    weight_bytes_per_parameter = 1 if plan.precision == "nf4" else (4 if plan.precision == "fp32" else 2)
    activation_bytes_per_value = 4 if plan.precision == "fp32" else 2
    adapter_weight_bytes = (
        plan.trainable_parameter_count * (4 if plan.precision == "fp32" else 2)
        if plan.method in {"lora", "qlora"} else 0
    )
    model_weight_bytes = plan.parameter_count * weight_bytes_per_parameter + adapter_weight_bytes
    gradient_bytes = plan.trainable_parameter_count * activation_bytes_per_value
    optimizer_bytes = plan.trainable_parameter_count * (8 if plan.precision == "fp32" else 12)
    checkpoint_bytes = model_weight_bytes + optimizer_bytes
    activation_bytes = (
        plan.sequence_length * plan.micro_batch_size * plan.hidden_size * plan.num_layers
        * activation_bytes_per_value * 8
    )
    estimated_ram_bytes = math.ceil((model_weight_bytes + gradient_bytes + optimizer_bytes + activation_bytes) * 1.25)
    staging_bytes = max(1_073_741_824, checkpoint_bytes // 10)
    estimated_disk_bytes = plan.dataset_bytes + checkpoint_bytes * plan.checkpoint_count + staging_bytes

    available_memory = host.gpu_memory_available_bytes if plan.accelerator == "cuda" else host.memory_available_bytes
    ram_fits = available_memory is not None and available_memory >= estimated_ram_bytes
    disk_fits = host.disk_available_bytes is not None and host.disk_available_bytes >= estimated_disk_bytes
    blockers: list[str] = []
    if plan.accelerator == "cuda":
        if host.gpu_memory_available_bytes is None:
            blockers.append("gpu_memory_unavailable_unverified")
        elif not ram_fits:
            blockers.append("gpu_memory_insufficient")
    elif host.memory_available_bytes is None:
        blockers.append("host_memory_unavailable")
    elif not ram_fits:
        blockers.append("host_memory_insufficient")
    if host.disk_available_bytes is None:
        blockers.append("disk_capacity_unavailable")
    elif not disk_fits:
        blockers.append("disk_capacity_insufficient")

    blockers.extend(["training_throughput_unbenchmarked", "training_worker_not_installed"])
    return {
        "schema_version": "1.0",
        "status": "blocked" if blockers else "preflight_only",
        "method": plan.method,
        "accelerator": plan.accelerator,
        "host": {
            "cpu_cores": host.cpu_cores,
            "memory_available_bytes": host.memory_available_bytes,
            "disk_available_bytes": host.disk_available_bytes,
            "gpu_memory_available_bytes": host.gpu_memory_available_bytes,
        },
        "estimates": {
            "model_weight_bytes": model_weight_bytes,
            "gradient_bytes": gradient_bytes,
            "optimizer_state_bytes": optimizer_bytes,
            "checkpoint_bytes": checkpoint_bytes,
            "activation_envelope_bytes": activation_bytes,
            "required_memory_bytes": estimated_ram_bytes,
            "required_disk_bytes": estimated_disk_bytes,
            "estimated_duration_seconds": None,
            "duration_status": "unbenchmarked",
            "method": "conservative_parameter_activation_and_checkpoint_envelope_v1",
        },
        "resource_fit": {"memory": ram_fits, "disk": disk_fits},
        "blockers": blockers,
        "can_start": False,
        "launch_enabled": False,
        "data_accessed": False,
        "network_accessed": False,
    }

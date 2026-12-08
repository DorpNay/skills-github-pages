import httpx
import pytest
from fastapi.testclient import TestClient

from gateway.app import Settings, create_app
from gateway.training_preflight import HostResources, TrainingPreflightRequestV1, build_training_preflight, probe_host_resources

API_KEY = "a" * 64


def settings(**overrides):
    values = dict(
        api_key=API_KEY,
        ollama_base_url="http://ollama.test:11434",
        allowed_models=("qwen3.5:4b",),
        cors_origins=("https://dorpnay.github.io",),
        cache_enabled=False,
        agent_runs_path="/tmp/alandi-training-preflight/agent-runs.sqlite3",
    )
    values.update(overrides)
    return Settings(**values)


def plan(**overrides):
    values = dict(
        method="from_scratch",
        accelerator="cpu",
        parameter_count=100_000_000,
        trainable_parameter_count=100_000_000,
        hidden_size=1024,
        num_layers=12,
        sequence_length=2048,
        micro_batch_size=1,
        epochs=1,
        dataset_bytes=2_000_000_000,
        checkpoint_count=2,
        precision="bf16",
    )
    values.update(overrides)
    return TrainingPreflightRequestV1.model_validate(values)


def test_preflight_is_metadata_only_and_never_authorizes_training():
    result = build_training_preflight(plan(), HostResources(8, 128_000_000_000, 500_000_000_000))
    assert result["can_start"] is False
    assert result["launch_enabled"] is False
    assert result["data_accessed"] is False
    assert result["network_accessed"] is False
    assert result["estimates"]["estimated_duration_seconds"] is None
    assert "training_throughput_unbenchmarked" in result["blockers"]
    assert "training_worker_not_installed" in result["blockers"]


def test_preflight_blocks_insufficient_memory_and_disk():
    result = build_training_preflight(plan(), HostResources(2, 1, 1))
    assert result["status"] == "blocked"
    assert result["resource_fit"] == {"memory": False, "disk": False}
    assert "host_memory_insufficient" in result["blockers"]
    assert "disk_capacity_insufficient" in result["blockers"]


def test_preflight_blocks_cuda_when_gpu_memory_is_not_verified():
    result = build_training_preflight(
        plan(method="qlora", accelerator="cuda", precision="nf4", trainable_parameter_count=1_000_000),
        HostResources(8, 128_000_000_000, 500_000_000_000),
    )
    assert result["status"] == "blocked"
    assert "gpu_memory_unavailable_unverified" in result["blockers"]


def test_training_plan_rejects_inconsistent_method_and_parameter_counts():
    with pytest.raises(ValueError):
        plan(method="lora", trainable_parameter_count=100_000_000)
    with pytest.raises(ValueError):
        plan(method="qlora", precision="bf16")


def test_training_preflight_endpoint_requires_auth_and_is_disabled_by_default():
    transport = httpx.MockTransport(lambda request: httpx.Response(404))
    with TestClient(create_app(settings(), transport=transport)) as client:
        assert client.post("/v1/training/preflight", json=plan().model_dump()).status_code == 401
        response = client.post(
            "/v1/training/preflight",
            headers={"Authorization": f"Bearer {API_KEY}"},
            json=plan().model_dump(),
        )
    assert response.status_code == 503


def test_training_preflight_endpoint_returns_no_launch_authority_or_external_calls(tmp_path):
    calls = []

    def handler(request):
        calls.append(request.url.path)
        return httpx.Response(404)

    config = settings(training_preflight_enabled=True, agent_runs_path=str(tmp_path / "agent-runs.sqlite3"))
    with TestClient(create_app(config, transport=httpx.MockTransport(handler))) as client:
        response = client.post(
            "/v1/training/preflight",
            headers={"Authorization": f"Bearer {API_KEY}"},
            json=plan().model_dump(),
        )
    assert response.status_code == 200, response.text
    payload = response.json()
    assert payload["can_start"] is False
    assert payload["launch_enabled"] is False
    assert payload["data_accessed"] is False
    assert payload["network_accessed"] is False
    assert payload["estimates"]["estimated_duration_seconds"] is None
    assert "training_worker_not_installed" in payload["blockers"]
    assert calls == []


def test_training_preflight_endpoint_rejects_unknown_fields():
    payload = plan().model_dump()
    payload["dataset_path"] = "/private/dataset"
    transport = httpx.MockTransport(lambda request: httpx.Response(404))
    with TestClient(create_app(settings(training_preflight_enabled=True), transport=transport)) as client:
        response = client.post(
            "/v1/training/preflight",
            headers={"Authorization": f"Bearer {API_KEY}"},
            json=payload,
        )
    assert response.status_code == 400



def test_preflight_accounts_for_gradients_and_full_checkpoint_state():
    result = build_training_preflight(plan(), HostResources(8, 128_000_000_000, 500_000_000_000))
    estimates = result["estimates"]
    assert estimates["model_weight_bytes"] == 200_000_000
    assert estimates["gradient_bytes"] == 200_000_000
    assert estimates["optimizer_state_bytes"] == 1_200_000_000
    assert estimates["checkpoint_bytes"] == 1_400_000_000
    assert estimates["required_memory_bytes"] >= int(
        (estimates["model_weight_bytes"] + estimates["gradient_bytes"]
         + estimates["optimizer_state_bytes"] + estimates["activation_envelope_bytes"]) * 1.25
    )


def test_qlora_estimate_includes_adapter_weights_gradients_and_optimizer_state():
    result = build_training_preflight(
        plan(method="qlora", precision="nf4", trainable_parameter_count=1_000_000),
        HostResources(8, 128_000_000_000, 500_000_000_000),
    )
    estimates = result["estimates"]
    assert estimates["model_weight_bytes"] == 102_000_000
    assert estimates["gradient_bytes"] == 2_000_000
    assert estimates["optimizer_state_bytes"] == 12_000_000
    assert estimates["checkpoint_bytes"] == 114_000_000


def test_cuda_memory_fit_uses_gpu_memory_not_host_ram():
    result = build_training_preflight(
        plan(accelerator="cuda"),
        HostResources(8, 256_000_000_000, 500_000_000_000, gpu_memory_available_bytes=1),
    )
    assert result["resource_fit"]["memory"] is False
    assert "gpu_memory_insufficient" in result["blockers"]


def test_probe_host_resources_uses_remaining_cgroup_v2_memory(tmp_path, monkeypatch):
    from gateway import training_preflight as module

    storage = tmp_path / "storage"
    storage.mkdir()
    cgroup = tmp_path / "cgroup"
    cgroup.mkdir()
    (cgroup / "memory.max").write_text(str(2 * 1024**3), encoding="ascii")
    (cgroup / "memory.current").write_text(str(1536 * 1024**2), encoding="ascii")
    monkeypatch.setattr(module.os, "sysconf", lambda name: 4096 if name == "SC_PAGE_SIZE" else 4_000_000)
    host = probe_host_resources(str(storage), cgroup_root=cgroup)
    assert host.memory_available_bytes == 512 * 1024**2


def test_probe_host_resources_uses_remaining_cgroup_v1_memory(tmp_path, monkeypatch):
    from gateway import training_preflight as module

    storage = tmp_path / "storage"
    storage.mkdir()
    cgroup = tmp_path / "cgroup"
    memory = cgroup / "memory"
    memory.mkdir(parents=True)
    (memory / "memory.limit_in_bytes").write_text("1000000000", encoding="ascii")
    (memory / "memory.usage_in_bytes").write_text("400000000", encoding="ascii")
    monkeypatch.setattr(module.os, "sysconf", lambda name: 4096 if name == "SC_PAGE_SIZE" else 4_000_000)
    host = probe_host_resources(str(storage), cgroup_root=cgroup)
    assert host.memory_available_bytes == 600_000_000


def test_probe_host_resources_fails_closed_when_cgroup_usage_is_unreadable(tmp_path, monkeypatch):
    from gateway import training_preflight as module

    storage = tmp_path / "storage"
    storage.mkdir()
    cgroup = tmp_path / "cgroup"
    cgroup.mkdir()
    (cgroup / "memory.max").write_text("1000000000", encoding="ascii")
    monkeypatch.setattr(module.os, "sysconf", lambda name: 4096 if name == "SC_PAGE_SIZE" else 4_000_000)
    host = probe_host_resources(str(storage), cgroup_root=cgroup)
    assert host.memory_available_bytes == 0

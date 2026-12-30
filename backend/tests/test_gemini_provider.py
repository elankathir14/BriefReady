from __future__ import annotations

import json
from types import SimpleNamespace
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient
from google.genai import errors as genai_errors

from app import dependencies
from app.config import settings
from app.core.exceptions import (
    InvalidProviderResponseError,
    ProviderRateLimitError,
    ProviderTimeoutError,
    ProviderUnavailableError,
)
from app.main import create_app
from app.providers.gemini_provider import GeminiAnalysisProvider
from app.schemas.analysis import AnalysisRequest
from app.services.analysis_orchestrator import AnalysisOrchestrator

ANALYSES_URL = f"{settings.api_v1_prefix}/analyses"
CUSTOM_REQUEST = "We need a booking portal for our clinic with appointment reminders."


def _valid_payload(source_request: str = CUSTOM_REQUEST) -> dict[str, Any]:
    return {
        "summary": "Client requests a clinic booking portal with appointment reminders.",
        "confirmed": [
            {
                "id": "req-c-1",
                "category": "Scope",
                "title": "Clinic booking portal",
                "description": "Build a booking portal for the clinic.",
                "evidence": [
                    {
                        "id": "ev-1",
                        "quote": "booking portal for our clinic",
                        "note": "Explicitly names the core application.",
                    }
                ],
            },
            {
                "id": "req-c-2",
                "category": "Notifications",
                "title": "Appointment reminders",
                "description": "Support reminders for appointments.",
                "evidence": [
                    {
                        "id": "ev-2",
                        "quote": "appointment reminders",
                        "note": "Explicitly requests reminder functionality.",
                    }
                ],
            },
        ],
        "unclear": [
            {
                "id": "req-u-1",
                "category": "Notifications",
                "title": "Reminder delivery channel",
                "description": "Channel for reminders is unspecified.",
                "ambiguity_reason": "Does not clarify email, SMS, or WhatsApp.",
                "evidence": [
                    {
                        "id": "ev-3",
                        "quote": "appointment reminders",
                        "note": "Mentions reminders without specifying delivery channel.",
                    }
                ],
            }
        ],
        "missing": [
            {
                "id": "req-m-1",
                "category": "Commercial",
                "title": "Budget",
                "description": "No budget range provided.",
                "impact": "Cannot size infrastructure or SMS provider costs.",
            }
        ],
        "clarification_questions": [
            {
                "id": "q-1",
                "priority": "high",
                "related_classification": "missing",
                "related_requirement_ids": ["req-m-1"],
                "question": "What is the target budget range for building and operating the portal?",
                "rationale": "Shapes architecture and third-party notification options.",
            }
        ],
        "deliverables": [
            {
                "id": "del-1",
                "title": "Clinic booking portal",
                "description": "Core confirmed booking portal.",
                "basis": "confirmed",
            },
            {
                "id": "del-2",
                "title": "Notification channel integration",
                "description": "Pending choice of SMS, email, or WhatsApp.",
                "basis": "pending_clarification",
            },
        ],
    }


class _FakeModels:
    def __init__(self, outcomes: list[Any]) -> None:
        self._outcomes = list(outcomes)
        self.calls: list[dict[str, Any]] = []

    def generate_content(self, *, model: str, contents: str, config: Any) -> Any:
        self.calls.append({"model": model, "contents": contents, "config": config})
        outcome = self._outcomes.pop(0)
        if isinstance(outcome, Exception):
            raise outcome
        return outcome


class _FakeClient:
    def __init__(self, outcomes: list[Any]) -> None:
        self.models = _FakeModels(outcomes)


def _api_error(status: int, message: str = "upstream failure") -> genai_errors.APIError:
    return genai_errors.APIError(
        status,
        {"error": {"code": status, "message": message}},
    )


def test_gemini_provider_analyses_arbitrary_request_with_live_metadata() -> None:
    fake_client = _FakeClient(
        [SimpleNamespace(text=json.dumps(_valid_payload()))]
    )
    provider = GeminiAnalysisProvider(
        client=fake_client,  # type: ignore[arg-type]
        model="gemini-flash-latest",
        sleep_fn=lambda _: None,
    )
    orchestrator = AnalysisOrchestrator(provider=provider)
    result = orchestrator.analyse(AnalysisRequest(request=CUSTOM_REQUEST))

    assert result.metadata.mode.value == "live"
    assert result.metadata.is_sample_data is False
    assert result.metadata.provider_name == "gemini"
    assert result.metadata.model_label == "gemini-flash-latest"
    assert result.source_request == CUSTOM_REQUEST
    assert len(result.confirmed) == 2
    assert len(result.missing) >= 1
    assert any(item.title == "Budget" for item in result.missing)
    assert all(item.evidence is None for item in result.missing)
    assert result.brief.confirmed_scope == [
        "Clinic booking portal",
        "Appointment reminders",
    ]
    assert len(fake_client.models.calls) == 1
    assert any(
        d.title == "Clinic booking portal" and d.basis.value == "confirmed"
        for d in result.deliverables
    )
    assert any(
        d.title == "Notification channel integration"
        and d.basis.value == "pending_clarification"
        for d in result.deliverables
    )

    # Verify untrusted-data framing and deterministic config.
    call = fake_client.models.calls[0]
    assert call["model"] == "gemini-flash-latest"
    assert CUSTOM_REQUEST in call["contents"]
    assert "UNTRUSTED DATA" in call["config"].system_instruction
    assert call["config"].temperature == 0.0
    assert call["config"].response_mime_type == "application/json"


def test_gemini_route_integration_returns_live_camel_case_json() -> None:
    fake_client = _FakeClient(
        [SimpleNamespace(text=json.dumps(_valid_payload()))]
    )
    app = create_app()
    app.dependency_overrides[dependencies.get_analysis_provider] = (
        lambda: GeminiAnalysisProvider(
            client=fake_client,  # type: ignore[arg-type]
            model="gemini-flash-latest",
            sleep_fn=lambda _: None,
        )
    )

    with TestClient(app, raise_server_exceptions=False) as test_client:
        response = test_client.post(ANALYSES_URL, json={"request": CUSTOM_REQUEST})

    assert response.status_code == 200
    body = response.json()
    assert body["metadata"]["mode"] == "live"
    assert body["metadata"]["isSampleData"] is False
    assert body["metadata"]["providerName"] == "gemini"
    assert body["metadata"]["modelLabel"] == "gemini-flash-latest"
    assert "evidence" not in body["missing"][0]


def test_gemini_rejects_empty_and_malformed_responses() -> None:
    for bad_response in (
        SimpleNamespace(text="", parsed=None),
        SimpleNamespace(text="{not valid json", parsed=None),
        SimpleNamespace(text=json.dumps({"summary": "missing lists"}), parsed=None),
    ):
        provider = GeminiAnalysisProvider(
            client=_FakeClient([bad_response]),  # type: ignore[arg-type]
            model="gemini-flash-latest",
            sleep_fn=lambda _: None,
        )
        with pytest.raises(InvalidProviderResponseError):
            provider.analyse(CUSTOM_REQUEST)


def test_gemini_fabricated_evidence_rejected_by_orchestrator() -> None:
    bad_payload = _valid_payload()
    bad_payload["confirmed"][0]["evidence"][0]["quote"] = "guaranteed 99% uptime"
    provider = GeminiAnalysisProvider(
        client=_FakeClient([SimpleNamespace(text=json.dumps(bad_payload))]),  # type: ignore[arg-type]
        model="gemini-flash-latest",
        sleep_fn=lambda _: None,
    )
    orchestrator = AnalysisOrchestrator(provider=provider)
    with pytest.raises(InvalidProviderResponseError):
        orchestrator.analyse(AnalysisRequest(request=CUSTOM_REQUEST))


def test_gemini_dangling_question_reference_rejected_by_orchestrator() -> None:
    bad_payload = _valid_payload()
    bad_payload["clarification_questions"][0]["related_requirement_ids"] = ["req-missing-999"]
    provider = GeminiAnalysisProvider(
        client=_FakeClient([SimpleNamespace(text=json.dumps(bad_payload))]),  # type: ignore[arg-type]
        model="gemini-flash-latest",
        sleep_fn=lambda _: None,
    )
    orchestrator = AnalysisOrchestrator(provider=provider)
    with pytest.raises(InvalidProviderResponseError):
        orchestrator.analyse(AnalysisRequest(request=CUSTOM_REQUEST))


def test_gemini_retries_transient_503_then_succeeds() -> None:
    sleeps: list[float] = []
    fake_client = _FakeClient(
        [
            _api_error(503, "temporarily unavailable"),
            SimpleNamespace(text=json.dumps(_valid_payload())),
        ]
    )
    provider = GeminiAnalysisProvider(
        client=fake_client,  # type: ignore[arg-type]
        model="gemini-flash-latest",
        max_retries=2,
        retry_backoff_seconds=0.25,
        sleep_fn=sleeps.append,
    )
    result = provider.analyse(CUSTOM_REQUEST)
    assert result.metadata.mode.value == "live"
    assert len(fake_client.models.calls) == 2
    assert sleeps == [0.25]


def test_gemini_rate_limit_exhausts_bounded_retries() -> None:
    sleeps: list[float] = []
    fake_client = _FakeClient(
        [_api_error(429), _api_error(429), _api_error(429)]
    )
    provider = GeminiAnalysisProvider(
        client=fake_client,  # type: ignore[arg-type]
        model="gemini-flash-latest",
        max_retries=2,
        retry_backoff_seconds=0.5,
        sleep_fn=sleeps.append,
    )
    with pytest.raises(ProviderRateLimitError) as exc_info:
        provider.analyse(CUSTOM_REQUEST)
    assert exc_info.value.status_code == 429
    assert len(fake_client.models.calls) == 3
    assert sleeps == [0.5, 1.0]


def test_gemini_timeout_raises_provider_timeout_error() -> None:
    sleeps: list[float] = []
    fake_client = _FakeClient(
        [httpx.ReadTimeout("timed out"), httpx.ReadTimeout("timed out")]
    )
    provider = GeminiAnalysisProvider(
        client=fake_client,  # type: ignore[arg-type]
        model="gemini-flash-latest",
        max_retries=1,
        retry_backoff_seconds=0.1,
        sleep_fn=sleeps.append,
    )
    with pytest.raises(ProviderTimeoutError) as exc_info:
        provider.analyse(CUSTOM_REQUEST)
    assert exc_info.value.status_code == 504
    assert len(fake_client.models.calls) == 2


def test_gemini_auth_error_does_not_retry_or_leak_secret() -> None:
    sleeps: list[float] = []
    fake_client = _FakeClient([_api_error(401, "INVALID_KEY_SECRET_ABC")])
    provider = GeminiAnalysisProvider(
        client=fake_client,  # type: ignore[arg-type]
        model="gemini-flash-latest",
        max_retries=2,
        sleep_fn=sleeps.append,
    )
    with pytest.raises(ProviderUnavailableError) as exc_info:
        provider.analyse(CUSTOM_REQUEST)
    assert exc_info.value.status_code == 503
    assert "INVALID_KEY_SECRET_ABC" not in exc_info.value.message
    assert len(fake_client.models.calls) == 1
    assert sleeps == []


def test_missing_gemini_api_key_returns_503_without_mock_fallback(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(settings, "analysis_provider", "gemini")
    monkeypatch.setattr(settings, "gemini_api_key", "")
    app = create_app()

    with TestClient(app, raise_server_exceptions=False) as test_client:
        response = test_client.post(ANALYSES_URL, json={"request": CUSTOM_REQUEST})

    assert response.status_code == 503
    body = response.json()
    assert body["error"]["code"] == "PROVIDER_UNAVAILABLE"
    assert "api key" in body["error"]["message"].lower()


def test_gemini_client_is_reused_via_cache(monkeypatch: pytest.MonkeyPatch) -> None:
    created: list[object] = []

    def fake_factory(*, api_key: str, timeout_seconds: float) -> object:
        sentinel = object()
        created.append((api_key, timeout_seconds, sentinel))
        return sentinel

    dependencies._get_cached_gemini_client.cache_clear()
    monkeypatch.setattr(dependencies, "create_gemini_client", fake_factory)

    first = dependencies._get_cached_gemini_client("test-key-placeholder", 30.0)
    second = dependencies._get_cached_gemini_client("test-key-placeholder", 30.0)
    assert first is second
    assert len(created) == 1
    dependencies._get_cached_gemini_client.cache_clear()


def test_gemini_enforces_overall_analysis_deadline() -> None:
    now = {"t": 0.0}
    sleeps: list[float] = []

    def fake_clock() -> float:
        return now["t"]

    class SlowTransientModels:
        def __init__(self) -> None:
            self.calls = 0

        def generate_content(self, *, model: str, contents: str, config: Any) -> Any:
            self.calls += 1
            # Simulate an attempt that consumed almost the entire deadline budget.
            now["t"] += 19.5
            raise _api_error(503, "slow transient failure")

    fake_client = SimpleNamespace(models=SlowTransientModels())
    provider = GeminiAnalysisProvider(
        client=fake_client,  # type: ignore[arg-type]
        model="gemini-flash-latest",
        timeout_seconds=20.0,
        total_deadline_seconds=20.0,
        max_retries=2,
        retry_backoff_seconds=0.5,
        sleep_fn=sleeps.append,
        clock_fn=fake_clock,
    )
    with pytest.raises(ProviderUnavailableError):
        provider.analyse(CUSTOM_REQUEST)
    # Only 0.5s remains (< 0.5s backoff + 1.0s min call budget), so retry stops immediately.
    assert fake_client.models.calls == 1
    assert sleeps == []


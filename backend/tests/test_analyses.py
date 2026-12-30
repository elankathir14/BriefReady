import json

from fastapi.testclient import TestClient

from app.config import settings
from app.dependencies import get_analysis_provider
from app.main import create_app
from app.schemas.analysis import AnalysisResponse


ANALYSES_URL = f"{settings.api_v1_prefix}/analyses"


def test_post_sample_analysis_returns_200_and_valid_contract(
    client: TestClient,
    sample_request: str,
) -> None:
    response = client.post(ANALYSES_URL, json={"request": sample_request})
    assert response.status_code == 200

    body = response.json()
    validated = AnalysisResponse.model_validate(body)
    assert validated.metadata.mode.value == "mock"
    assert validated.metadata.is_sample_data is True
    assert validated.metadata.provider_name == "mock"
    assert body["sourceRequest"] == sample_request
    assert len(body["confirmed"]) == 2
    assert len(body["unclear"]) == 2
    assert len(body["missing"]) == 4
    assert len(body["clarificationQuestions"]) == 7
    assert len(body["deliverables"]) == 6
    assert "brief" in body
    assert body["brief"]["budget"] == "TBD — awaiting client clarification"

    # Missing requirements must not emit an `evidence` key.
    for item in body["missing"]:
        assert "evidence" not in item

    # Confirmed requirements must emit verbatim non-empty evidence.
    for item in body["confirmed"]:
        assert len(item["evidence"]) >= 1
        for ev in item["evidence"]:
            assert ev["quote"] in sample_request

    # CamelCase serialization check on nested unclear field.
    for item in body["unclear"]:
        assert "ambiguityReason" in item
        assert "ambiguity_reason" not in item

    # Deliverables distinguish confirmed vs pending clarification.
    bases = {item["basis"] for item in body["deliverables"]}
    assert bases == {"confirmed", "pending_clarification"}


def test_unsupported_custom_request_returns_demo_sample_only(
    client: TestClient,
) -> None:
    response = client.post(
        ANALYSES_URL,
        json={"request": "Build an inventory tracking mobile app for warehouses."},
    )
    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "DEMO_SAMPLE_ONLY"
    assert "demonstration request" in body["error"]["message"].lower()


def test_malformed_provider_response_returns_502_safely(
    sample_request: str,
) -> None:
    class MalformedProvider:
        @property
        def name(self) -> str:
            return "malformed"

        def analyse(self, _source_request: str) -> dict[str, object]:
            return {"unexpected": "shape"}

    app = create_app()
    app.dependency_overrides[get_analysis_provider] = lambda: MalformedProvider()

    with TestClient(app, raise_server_exceptions=False) as test_client:
        response = test_client.post(ANALYSES_URL, json={"request": sample_request})

    assert response.status_code == 502
    assert response.json()["error"]["code"] == "PROVIDER_INVALID_RESPONSE"


def test_provider_with_non_verbatim_quote_returns_502(
    sample_request: str,
) -> None:
    from app.providers.mock_provider import MockAnalysisProvider

    class FabricatedQuoteProvider:
        @property
        def name(self) -> str:
            return "bad-quote"

        def analyse(self, source_request: str) -> AnalysisResponse:
            result = MockAnalysisProvider().analyse(source_request)
            result.confirmed[0].evidence[0].quote = "Invented quote not in message"
            return result

    app = create_app()
    app.dependency_overrides[get_analysis_provider] = lambda: FabricatedQuoteProvider()

    with TestClient(app, raise_server_exceptions=False) as test_client:
        response = test_client.post(ANALYSES_URL, json={"request": sample_request})

    assert response.status_code == 502
    assert response.json()["error"]["code"] == "PROVIDER_INVALID_RESPONSE"


def test_unexpected_provider_exception_hides_internal_details(
    sample_request: str,
) -> None:
    class CrashingProvider:
        @property
        def name(self) -> str:
            return "crashing"

        def analyse(self, _source_request: str) -> AnalysisResponse:
            raise RuntimeError("SECRET_DB_PASSWORD_LEAK")

    app = create_app()
    app.dependency_overrides[get_analysis_provider] = lambda: CrashingProvider()

    with TestClient(app, raise_server_exceptions=False) as test_client:
        response = test_client.post(ANALYSES_URL, json={"request": sample_request})

    assert response.status_code == 500
    body = response.json()
    assert body["error"]["code"] == "INTERNAL_SERVER_ERROR"
    assert "SECRET_DB_PASSWORD_LEAK" not in response.text
    assert "Traceback" not in response.text


def test_analyses_cors_preflight_allows_configured_origin(
    client: TestClient,
) -> None:
    response = client.options(
        ANALYSES_URL,
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
    assert "POST" in response.headers.get("access-control-allow-methods", "")


def test_analyses_cors_blocks_disallowed_origin(
    client: TestClient,
    sample_request: str,
) -> None:
    response = client.post(
        ANALYSES_URL,
        headers={"Origin": "https://attacker.example"},
        json={"request": sample_request},
    )
    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers


def test_oversized_request_body_returns_413(client: TestClient) -> None:
    huge_payload = json.dumps({"request": "x" * (settings.max_request_body_bytes + 1024)})
    response = client.post(
        ANALYSES_URL,
        content=huge_payload,
        headers={"Content-Type": "application/json"},
    )
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "REQUEST_TOO_LARGE"

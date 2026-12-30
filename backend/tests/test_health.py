from fastapi.testclient import TestClient

from app.config import settings


def test_root_references_versioned_endpoints(client: TestClient) -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["service"] == settings.app_name
    assert payload["health"] == f"{settings.api_v1_prefix}/health"
    assert payload["analyses"] == f"{settings.api_v1_prefix}/analyses"


def test_v1_health_returns_ok(client: TestClient) -> None:
    response = client.get(f"{settings.api_v1_prefix}/health")
    assert response.status_code == 200
    assert response.json() == {
        "status": "ok",
        "service": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
    }


def test_old_unversioned_health_endpoint_removed(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 404
    body = response.json()
    assert body["error"]["code"] == "NOT_FOUND"


def test_health_cors_allows_configured_origins(client: TestClient) -> None:
    for origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
        response = client.get(
            f"{settings.api_v1_prefix}/health",
            headers={"Origin": origin},
        )
        assert response.status_code == 200
        assert response.headers.get("access-control-allow-origin") == origin
        assert response.headers.get("access-control-allow-credentials") == "true"


def test_health_cors_blocks_disallowed_origin(client: TestClient) -> None:
    response = client.get(
        f"{settings.api_v1_prefix}/health",
        headers={"Origin": "https://untrusted.example"},
    )
    assert response.status_code == 200
    assert "access-control-allow-origin" not in response.headers

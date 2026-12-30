import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

# Ensure `backend/` is importable regardless of working directory.
BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import create_app
from app.providers.mock_provider import SAMPLE_CLIENT_REQUEST


@pytest.fixture()
def sample_request() -> str:
    return SAMPLE_CLIENT_REQUEST


@pytest.fixture(autouse=True)
def isolate_test_environment(monkeypatch: pytest.MonkeyPatch) -> None:
    """Keep tests deterministic and quota-safe even when local .env enables Gemini."""
    from app.config import settings
    from app.dependencies import get_rate_limiter

    monkeypatch.setattr(settings, "analysis_provider", "mock")
    get_rate_limiter().reset()


@pytest.fixture()
def client() -> TestClient:
    app = create_app()
    with TestClient(app, raise_server_exceptions=False) as test_client:
        yield test_client

from functools import lru_cache

from fastapi import Depends, Request
from google import genai

from app.config import settings
from app.core.exceptions import ProviderUnavailableError
from app.core.rate_limiter import ConcurrencyGuard, InMemoryRateLimiter
from app.providers.base import AnalysisProvider
from app.providers.gemini_provider import GeminiAnalysisProvider, create_gemini_client
from app.providers.mock_provider import MockAnalysisProvider
from app.services.analysis_orchestrator import AnalysisOrchestrator

_rate_limiter = InMemoryRateLimiter(
    max_requests=settings.rate_limit_max_requests,
    window_seconds=settings.rate_limit_window_seconds,
)
_concurrency_guard = ConcurrencyGuard(
    max_concurrent=settings.max_concurrent_analyses
)


@lru_cache(maxsize=4)
def _get_cached_gemini_client(api_key: str, timeout_seconds: float) -> genai.Client:
    """Reuse google-genai Client instances across requests for connection pooling."""
    return create_gemini_client(api_key=api_key, timeout_seconds=timeout_seconds)


def get_rate_limiter() -> InMemoryRateLimiter:
    return _rate_limiter


def get_concurrency_guard() -> ConcurrencyGuard:
    return _concurrency_guard


def enforce_analysis_rate_limit(
    request: Request,
    limiter: InMemoryRateLimiter = Depends(get_rate_limiter),
) -> None:
    """Apply per-peer rate limiting without trusting spoofable X-Forwarded-For headers."""
    if not settings.rate_limit_enabled:
        return
    client_key = request.client.host if request.client and request.client.host else "unknown"
    limiter.check(client_key)


def get_analysis_provider() -> AnalysisProvider:
    """Composition root selecting the configured AnalysisProvider adapter."""
    provider_name = settings.analysis_provider.strip().lower()

    if provider_name == "mock":
        return MockAnalysisProvider()

    if provider_name == "gemini":
        api_key = settings.gemini_api_key.strip()
        model = settings.gemini_model.strip()
        if not api_key:
            raise ProviderUnavailableError(
                "Gemini API key is not configured on the backend."
            )
        if not model:
            raise ProviderUnavailableError(
                "Gemini model name is not configured on the backend."
            )
        client = _get_cached_gemini_client(api_key, settings.gemini_timeout_seconds)
        return GeminiAnalysisProvider(
            client=client,
            model=model,
            timeout_seconds=settings.gemini_timeout_seconds,
            total_deadline_seconds=settings.gemini_total_deadline_seconds,
            max_retries=settings.gemini_max_retries,
            retry_backoff_seconds=settings.gemini_retry_backoff_seconds,
            max_output_tokens=settings.gemini_max_output_tokens,
        )

    raise ProviderUnavailableError(
        f"Configured analysis provider '{provider_name}' is not supported."
    )


def get_analysis_orchestrator(
    provider: AnalysisProvider = Depends(get_analysis_provider),
) -> AnalysisOrchestrator:
    """Construct an AnalysisOrchestrator with its injected provider dependency."""
    return AnalysisOrchestrator(provider=provider)

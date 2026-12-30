from fastapi import Depends

from app.config import settings
from app.core.exceptions import ProviderUnavailableError
from app.providers.base import AnalysisProvider
from app.providers.mock_provider import MockAnalysisProvider
from app.services.analysis_orchestrator import AnalysisOrchestrator


def get_analysis_provider() -> AnalysisProvider:
    """Composition root selecting the configured AnalysisProvider adapter."""
    provider_name = settings.analysis_provider.strip().lower()
    if provider_name == "mock":
        return MockAnalysisProvider()
    raise ProviderUnavailableError(
        f"Configured analysis provider '{provider_name}' is not available in Phase 3."
    )


def get_analysis_orchestrator(
    provider: AnalysisProvider = Depends(get_analysis_provider),
) -> AnalysisOrchestrator:
    """Construct an AnalysisOrchestrator with its injected provider dependency."""
    return AnalysisOrchestrator(provider=provider)

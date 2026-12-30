from typing import Protocol

from app.schemas.analysis import AnalysisResponse


class AnalysisProvider(Protocol):
    """Strategy/Adapter port for requirement analysis providers.

    Future providers (for example, a Google Gemini adapter in Phase 4) implement
    this interface without leaking vendor-specific details to routes or the
    orchestrator.
    """

    @property
    def name(self) -> str:
        """Stable identifier for this provider implementation."""
        ...

    def analyse(self, source_request: str) -> AnalysisResponse:
        """Analyse raw client request text and return a structured AnalysisResponse."""
        ...

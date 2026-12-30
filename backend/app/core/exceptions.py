from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class AppError(Exception):
    """Base structured application exception safe to expose to API clients."""

    code: str
    message: str
    status_code: int = 500
    details: list[dict[str, Any]] | None = None

    def __str__(self) -> str:
        return f"{self.code}: {self.message}"


class DemoSampleOnlyError(AppError):
    """Raised when mock mode receives an unsupported custom client request."""

    def __init__(
        self,
        message: str = (
            "The current backend prototype supports the demonstration request only. "
            "Live Google Gemini analysis is planned for Phase 4."
        ),
    ) -> None:
        super().__init__(
            code="DEMO_SAMPLE_ONLY",
            message=message,
            status_code=422,
        )


class InvalidProviderResponseError(AppError):
    """Raised when a provider returns malformed or contract-violating output."""

    def __init__(
        self,
        message: str = "The analysis provider returned an invalid response structure.",
    ) -> None:
        super().__init__(
            code="PROVIDER_INVALID_RESPONSE",
            message=message,
            status_code=502,
        )


class ProviderTimeoutError(AppError):
    """Reserved for future upstream AI provider timeouts."""

    def __init__(
        self,
        message: str = "The analysis provider timed out. Please try again.",
    ) -> None:
        super().__init__(
            code="PROVIDER_TIMEOUT",
            message=message,
            status_code=504,
        )


class ProviderRateLimitError(AppError):
    """Reserved for future upstream AI provider rate limiting."""

    def __init__(
        self,
        message: str = "The analysis provider is temporarily rate-limited. Please retry shortly.",
    ) -> None:
        super().__init__(
            code="PROVIDER_RATE_LIMITED",
            message=message,
            status_code=429,
        )


class ProviderUnavailableError(AppError):
    """Reserved for future upstream AI provider outages or configuration errors."""

    def __init__(
        self,
        message: str = "The analysis provider is currently unavailable.",
    ) -> None:
        super().__init__(
            code="PROVIDER_UNAVAILABLE",
            message=message,
            status_code=503,
        )


class RateLimitExceededError(AppError):
    """Raised when a client exceeds the analysis API rate limit."""

    def __init__(self, retry_after_seconds: int) -> None:
        super().__init__(
            code="RATE_LIMITED",
            message=(
                f"Too many analysis requests. Please retry in {retry_after_seconds} seconds."
            ),
            status_code=429,
        )
        self.retry_after_seconds = max(1, retry_after_seconds)


class ServerBusyError(AppError):
    """Raised when bounded concurrent analysis capacity is saturated."""

    def __init__(
        self,
        message: str = "Analysis capacity is temporarily busy. Please retry shortly.",
    ) -> None:
        super().__init__(
            code="SERVER_BUSY",
            message=message,
            status_code=503,
        )

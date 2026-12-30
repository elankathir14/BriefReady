from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Application settings loaded from environment variables or root .env."""

    app_name: str = "BriefReady AI API"
    app_version: str = "0.1.0"
    api_v1_prefix: str = "/api/v1"
    environment: str = "development"
    backend_host: str = "127.0.0.1"
    backend_port: int = 8000
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Analysis request constraints (named configuration constants).
    request_min_length: int = 10
    request_max_length: int = 4000
    max_request_body_bytes: int = 65536
    analysis_provider: str = "mock"

    # Single-instance MVP abuse protection & bounded concurrency.
    rate_limit_enabled: bool = True
    rate_limit_max_requests: int = 10
    rate_limit_window_seconds: int = 60
    max_concurrent_analyses: int = 4

    # Google Gemini API settings (Phase 4 — backend only, never exposed to frontend).
    # Keep frontend API_CONFIG.requestTimeoutMs (45s) strictly above gemini_total_deadline_seconds (40s).
    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash-lite"
    gemini_timeout_seconds: float = 25.0
    gemini_total_deadline_seconds: float = 40.0
    gemini_max_retries: int = 2
    gemini_retry_backoff_seconds: float = 0.5
    gemini_max_output_tokens: int = 4096

    model_config = SettingsConfigDict(
        env_file=PROJECT_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()

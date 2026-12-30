from __future__ import annotations

import logging
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.exceptions import AppError, RateLimitExceededError
from app.schemas.errors import ErrorDetail, ErrorResponse

logger = logging.getLogger(__name__)

_HTTP_STATUS_CODES: dict[int, str] = {
    400: "BAD_REQUEST",
    401: "UNAUTHORIZED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    405: "METHOD_NOT_ALLOWED",
    413: "REQUEST_TOO_LARGE",
    422: "VALIDATION_ERROR",
    429: "RATE_LIMITED",
}


def build_error_response(
    *,
    code: str,
    message: str,
    status_code: int,
    details: list[dict[str, Any]] | None = None,
) -> JSONResponse:
    """Create a JSONResponse conforming to the standard ErrorResponse envelope."""
    payload = ErrorResponse(
        error=ErrorDetail(code=code, message=message, details=details)
    )
    return JSONResponse(
        status_code=status_code,
        content=payload.model_dump(exclude_none=True),
    )


def _format_validation_details(exc: RequestValidationError) -> list[dict[str, Any]]:
    sanitized: list[dict[str, Any]] = []
    for item in exc.errors():
        loc = ".".join(str(part) for part in item.get("loc", ()))
        msg = str(item.get("msg", "Invalid value."))
        # Strip Pydantic's internal "Value error, " prefix for cleaner client messages.
        if msg.startswith("Value error, "):
            msg = msg[len("Value error, ") :]
        sanitized.append(
            {
                "field": loc or "body",
                "message": msg,
                "type": str(item.get("type", "validation_error")),
            }
        )
    return sanitized


def register_exception_handlers(app: FastAPI) -> None:
    """Register global exception handlers returning consistent ErrorResponse JSON."""

    @app.exception_handler(AppError)
    async def handle_app_error(_request: Request, exc: AppError) -> JSONResponse:
        response = build_error_response(
            code=exc.code,
            message=exc.message,
            status_code=exc.status_code,
            details=exc.details,
        )
        if isinstance(exc, RateLimitExceededError):
            response.headers["Retry-After"] = str(exc.retry_after_seconds)
        return response

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        _request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        details = _format_validation_details(exc)
        summary = (
            details[0]["message"]
            if details
            else "The request payload failed validation."
        )
        return build_error_response(
            code="VALIDATION_ERROR",
            message=summary,
            status_code=422,
            details=details,
        )

    @app.exception_handler(StarletteHTTPException)
    async def handle_http_exception(
        _request: Request, exc: StarletteHTTPException
    ) -> JSONResponse:
        code = _HTTP_STATUS_CODES.get(exc.status_code, "HTTP_ERROR")
        message = (
            exc.detail
            if isinstance(exc.detail, str) and exc.detail.strip()
            else "The request could not be completed."
        )
        return build_error_response(
            code=code,
            message=message,
            status_code=exc.status_code,
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_exception(
        request: Request, exc: Exception
    ) -> JSONResponse:
        # Log only the exception class and path — never raw client request bodies.
        logger.error(
            "Unhandled %s on %s %s",
            type(exc).__name__,
            request.method,
            request.url.path,
        )
        return build_error_response(
            code="INTERNAL_SERVER_ERROR",
            message="An unexpected internal error occurred.",
            status_code=500,
        )

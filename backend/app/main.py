from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.config import settings
from app.core.exception_handlers import (
    build_error_response,
    register_exception_handlers,
)
from app.routes.analyses import router as analyses_router
from app.routes.health import router as health_router


class RequestBodySizeLimitMiddleware:
    """Pure ASGI middleware rejecting oversized HTTP request bodies with HTTP 413."""

    def __init__(self, app: ASGIApp, max_bytes: int) -> None:
        self._app = app
        self._max_bytes = max_bytes

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self._app(scope, receive, send)
            return

        content_length = _parse_content_length(scope.get("headers", ()))
        if content_length is not None and content_length > self._max_bytes:
            response = build_error_response(
                code="REQUEST_TOO_LARGE",
                message="Request payload exceeds the maximum allowed size.",
                status_code=413,
            )
            await response(scope, receive, send)
            return

        received_bytes = 0
        limit_exceeded = False

        async def limited_receive() -> Message:
            nonlocal received_bytes, limit_exceeded
            message = await receive()
            if message["type"] == "http.request":
                received_bytes += len(message.get("body", b""))
                if received_bytes > self._max_bytes:
                    limit_exceeded = True
                    return {"type": "http.request", "body": b"", "more_body": False}
            return message

        async def guarded_send(message: Message) -> None:
            if limit_exceeded:
                return
            await send(message)

        await self._app(scope, limited_receive, guarded_send)

        if limit_exceeded:
            response = build_error_response(
                code="REQUEST_TOO_LARGE",
                message="Request payload exceeds the maximum allowed size.",
                status_code=413,
            )
            await response(scope, receive, send)


def _parse_content_length(headers: list[tuple[bytes, bytes]] | tuple[tuple[bytes, bytes], ...]) -> int | None:
    for key, value in headers:
        if key.lower() == b"content-length":
            try:
                return int(value.decode("ascii"))
            except (UnicodeDecodeError, ValueError):
                return None
    return None


class SecurityHeadersMiddleware:
    """Adds baseline HTTP security headers and disables caching of API responses."""

    def __init__(self, app: ASGIApp) -> None:
        self._app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self._app(scope, receive, send)
            return

        path: str = scope.get("path", "")

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = list(message.get("headers", ()))
                headers.extend(
                    [
                        (b"x-content-type-options", b"nosniff"),
                        (b"x-frame-options", b"DENY"),
                        (b"referrer-policy", b"strict-origin-when-cross-origin"),
                        (
                            b"permissions-policy",
                            b"camera=(), microphone=(), geolocation=()",
                        ),
                    ]
                )
                if path.startswith(settings.api_v1_prefix):
                    headers.append((b"cache-control", b"no-store"))
                message = {**message, "headers": headers}
            await send(message)

        await self._app(scope, receive, send_with_headers)


def create_app() -> FastAPI:
    application = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Convert vague client requests into clear, evidence-backed project briefs.",
    )

    register_exception_handlers(application)

    application.add_middleware(
        RequestBodySizeLimitMiddleware,
        max_bytes=settings.max_request_body_bytes,
    )
    application.add_middleware(SecurityHeadersMiddleware)
    application.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Accept"],
    )

    application.include_router(health_router, prefix=settings.api_v1_prefix)
    application.include_router(analyses_router, prefix=settings.api_v1_prefix)

    @application.get("/")
    def read_root() -> dict[str, str]:
        return {
            "service": settings.app_name,
            "status": "running",
            "health": f"{settings.api_v1_prefix}/health",
            "analyses": f"{settings.api_v1_prefix}/analyses",
            "docs": "/docs",
        }

    return application


app = create_app()

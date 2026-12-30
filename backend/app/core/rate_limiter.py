"""Lightweight single-instance sliding-window rate limiter & concurrency guard.

Limitations:
- State is stored in process memory and resets on restart.
- Not shared across multiple worker processes or horizontal replicas.
- Uses direct socket peer host (`request.client.host`) and intentionally ignores
  untrusted `X-Forwarded-For` headers to prevent spoofing.
"""

from __future__ import annotations

import threading
import time
from collections import deque
from collections.abc import Callable
from contextlib import contextmanager
from typing import Iterator

from app.core.exceptions import RateLimitExceededError, ServerBusyError


class InMemoryRateLimiter:
    """Thread-safe sliding-window request rate limiter keyed by client identity."""

    def __init__(
        self,
        *,
        max_requests: int,
        window_seconds: int,
        clock_fn: Callable[[], float] = time.monotonic,
    ) -> None:
        self._max_requests = max(1, max_requests)
        self._window_seconds = max(1, window_seconds)
        self._clock = clock_fn
        self._lock = threading.Lock()
        self._hits: dict[str, deque[float]] = {}

    def check(self, client_key: str) -> None:
        """Record a hit or raise RateLimitExceededError if over quota."""
        now = self._clock()
        cutoff = now - self._window_seconds

        with self._lock:
            bucket = self._hits.setdefault(client_key, deque())
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()

            if len(bucket) >= self._max_requests:
                retry_after = int(self._window_seconds - (now - bucket[0])) + 1
                raise RateLimitExceededError(retry_after_seconds=retry_after)

            bucket.append(now)

    def reset(self) -> None:
        with self._lock:
            self._hits.clear()


class ConcurrencyGuard:
    """Caps simultaneous analysis requests using a bounded semaphore."""

    def __init__(self, max_concurrent: int) -> None:
        self._semaphore = threading.BoundedSemaphore(max(1, max_concurrent))

    @contextmanager
    def slot(self, timeout_seconds: float = 0.05) -> Iterator[None]:
        acquired = self._semaphore.acquire(timeout=timeout_seconds)
        if not acquired:
            raise ServerBusyError()
        try:
            yield
        finally:
            self._semaphore.release()

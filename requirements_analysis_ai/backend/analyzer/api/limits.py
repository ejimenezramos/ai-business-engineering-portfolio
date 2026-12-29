"""Abuse protection for a public demo.

Counters live in memory: they reset on restart and are per process, so run a
single worker. Set a budget alert in Google Cloud as the final safeguard.
"""

import math
import threading
import time
from collections import deque
from collections.abc import Callable
from contextlib import contextmanager

from fastapi import Request

from ..config import Settings
from ..domain.errors import ClientRateLimited, DailyLimitReached, ServerBusy

DAY = 86_400


class UsageLimiter:
    def __init__(self, settings: Settings, clock: Callable[[], float] = time.monotonic):
        self._requests = settings.rate_limit_requests
        self._window = settings.rate_limit_window_seconds
        self._daily = settings.daily_analysis_limit
        self._clock = clock
        self._lock = threading.Lock()
        self._slots = threading.BoundedSemaphore(settings.max_concurrent_analyses)
        self._clients: dict[str, deque[float]] = {}
        self._all: deque[float] = deque()

    @staticmethod
    def _expire(hits: deque[float], cutoff: float) -> None:
        while hits and hits[0] <= cutoff:
            hits.popleft()

    def _register(self, client: str) -> None:
        with self._lock:
            now = self._clock()
            for key in list(self._clients):
                self._expire(self._clients[key], now - self._window)
                if not self._clients[key]:
                    del self._clients[key]
            self._expire(self._all, now - DAY)

            hits = self._clients.get(client, deque())
            if len(hits) >= self._requests:
                raise ClientRateLimited(math.ceil(hits[0] + self._window - now))
            if len(self._all) >= self._daily:
                raise DailyLimitReached(math.ceil(self._all[0] + DAY - now))
            hits.append(now)
            self._clients[client] = hits
            self._all.append(now)

    @contextmanager
    def analysis_slot(self, client: str):
        if not self._slots.acquire(blocking=False):
            raise ServerBusy(retry_after=5)
        try:
            self._register(client)
            yield
        finally:
            self._slots.release()


def client_id(request: Request, trusted_header: str | None) -> str:
    if trusted_header and (value := request.headers.get(trusted_header)):
        return value.strip()
    return request.client.host if request.client else "unknown"

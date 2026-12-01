"""Normalized in-memory WebSocket event bus with per-run replay and global inbox fan-out.

Delegates to core ``praisonaiui.event_bus.InMemoryEventBus`` when available,
with a lightweight stdlib fallback for older ``aiui`` wheels.
"""

from __future__ import annotations

import asyncio
import itertools
from collections import deque
from datetime import datetime, timezone
from typing import Any

try:
    from praisonaiui.event_bus import InMemoryEventBus as _SdkEventBus
except ImportError:  # pragma: no cover - fallback for older aiui wheels
    _SdkEventBus = None


if _SdkEventBus is not None:

    class RunEventBus(_SdkEventBus):
        """Per-run event bus backed directly by ``praisonaiui.event_bus.InMemoryEventBus``."""

        def __init__(self, *, max_history: int = 500) -> None:
            super().__init__(max_history=max_history, topic_key="run_id")

        def subscribe_run(self, run_id: str) -> asyncio.Queue[dict[str, Any]]:
            return self.subscribe(run_id)

        def unsubscribe_run(self, run_id: str, q: asyncio.Queue[dict[str, Any]]) -> None:
            self.unsubscribe(run_id, q)

else:

    class RunEventBus:  # type: ignore[no-redef]
        """Fallback in-memory event bus for older ``aiui`` wheels."""

        def __init__(self, *, max_history: int = 500) -> None:
            self._seq = itertools.count(1)
            self._max_history = max_history
            self._history: dict[str, deque[dict[str, Any]]] = {}
            self._run_subs: dict[str, set[asyncio.Queue[dict[str, Any]]]] = {}
            self._global_subs: set[asyncio.Queue[dict[str, Any]]] = set()

        def publish(self, run_id: str, event_type: str, payload: dict[str, Any] | None = None) -> dict[str, Any]:
            event = {
                "seq": next(self._seq),
                "run_id": run_id,
                "type": event_type,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "payload": payload or {},
            }
            buf = self._history.setdefault(run_id, deque(maxlen=self._max_history))
            buf.append(event)
            for q in list(self._run_subs.get(run_id, ())):
                self._offer(q, event)
            for q in list(self._global_subs):
                self._offer(q, event)
            return event

        @staticmethod
        def _offer(q: asyncio.Queue[dict[str, Any]], event: dict[str, Any]) -> None:
            try:
                q.put_nowait(event)
            except asyncio.QueueFull:
                try:
                    q.get_nowait()
                    q.put_nowait(event)
                except asyncio.QueueEmpty:
                    pass

        def history(self, run_id: str, *, after_seq: int = 0) -> list[dict[str, Any]]:
            buf = self._history.get(run_id)
            return [] if not buf else [e for e in buf if e["seq"] > after_seq]

        def subscribe_run(self, run_id: str) -> asyncio.Queue[dict[str, Any]]:
            q: asyncio.Queue[dict[str, Any]] = asyncio.Queue(maxsize=256)
            self._run_subs.setdefault(run_id, set()).add(q)
            return q

        def unsubscribe_run(self, run_id: str, q: asyncio.Queue[dict[str, Any]]) -> None:
            subs = self._run_subs.get(run_id)
            if subs:
                subs.discard(q)
                if not subs:
                    del self._run_subs[run_id]

        def subscribe_global(self) -> asyncio.Queue[dict[str, Any]]:
            q: asyncio.Queue[dict[str, Any]] = asyncio.Queue(maxsize=256)
            self._global_subs.add(q)
            return q

        def unsubscribe_global(self, q: asyncio.Queue[dict[str, Any]]) -> None:
            self._global_subs.discard(q)

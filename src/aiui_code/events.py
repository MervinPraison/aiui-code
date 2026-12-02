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
        """Per-run event bus backed by ``praisonaiui.event_bus.InMemoryEventBus`` + optional persistence."""

        def __init__(self, *, max_history: int = 500, persistence: Any = None) -> None:
            super().__init__(max_history=max_history, topic_key="run_id")
            self._persistence = persistence

        def publish(self, run_id: str, event_type: str, payload: dict[str, Any] | None = None) -> dict[str, Any]:
            body = dict(payload or {})
            if self._persistence is not None and event_type == "tool.result" and isinstance(body.get("output"), str) and len(body["output"]) > 8192:
                # Peek next seq safely using current history length fallback if needed.
                hint_seq = len(self._history.get(run_id, ())) + 1
                preview, path = self._persistence.offload_tool_output(run_id, hint_seq, body["output"])
                body["output"] = preview
                if path:
                    body["output_path"] = path
                    body["offloaded"] = True
            ev = super().publish(run_id, event_type, body)
            if self._persistence is not None:
                try:
                    self._persistence.append_event(run_id, ev)
                except Exception:
                    pass
            return ev

        def restore_history(self, run_id: str, events: list[dict[str, Any]]) -> int:
            """Rehydrate persisted events on startup and advance sequence counter past max seq."""
            if not events:
                return 0
            buf = self._history.setdefault(run_id, deque(maxlen=self._max_history))
            buf.clear()
            max_seq = 0
            for ev in events:
                buf.append(ev)
                s = int(ev.get("seq") or 0)
                if s > max_seq:
                    max_seq = s
            # Advance sequence counter safely past restored sequence numbers.
            if max_seq > 0:
                cur = next(self._seq)
                if cur <= max_seq:
                    self._seq = itertools.count(max_seq + 1)
                else:
                    self._seq = itertools.count(cur)
            return max_seq

        def subscribe_run(self, run_id: str) -> asyncio.Queue[dict[str, Any]]:
            return self.subscribe(run_id)

        def unsubscribe_run(self, run_id: str, q: asyncio.Queue[dict[str, Any]]) -> None:
            self.unsubscribe(run_id, q)

else:

    class RunEventBus:  # type: ignore[no-redef]
        """Fallback in-memory event bus for older ``aiui`` wheels."""

        def __init__(self, *, max_history: int = 500, persistence: Any = None) -> None:
            self._seq = itertools.count(1)
            self._max_history = max_history
            self._persistence = persistence
            self._history: dict[str, deque[dict[str, Any]]] = {}
            self._run_subs: dict[str, set[asyncio.Queue[dict[str, Any]]]] = {}
            self._global_subs: set[asyncio.Queue[dict[str, Any]]] = set()

        def publish(self, run_id: str, event_type: str, payload: dict[str, Any] | None = None) -> dict[str, Any]:
            body = dict(payload or {})
            seq = next(self._seq)
            if self._persistence is not None and event_type == "tool.result" and isinstance(body.get("output"), str) and len(body["output"]) > 8192:
                preview, path = self._persistence.offload_tool_output(run_id, seq, body["output"])
                body["output"] = preview
                if path:
                    body["output_path"] = path
                    body["offloaded"] = True
            event = {
                "seq": seq,
                "run_id": run_id,
                "type": event_type,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "payload": body,
            }
            buf = self._history.setdefault(run_id, deque(maxlen=self._max_history))
            buf.append(event)
            if self._persistence is not None:
                try:
                    self._persistence.append_event(run_id, event)
                except Exception:
                    pass
            for q in list(self._run_subs.get(run_id, ())):
                self._offer(q, event)
            for q in list(self._global_subs):
                self._offer(q, event)
            return event

        def restore_history(self, run_id: str, events: list[dict[str, Any]]) -> int:
            if not events:
                return 0
            buf = self._history.setdefault(run_id, deque(maxlen=self._max_history))
            buf.clear()
            max_seq = 0
            for ev in events:
                buf.append(ev)
                s = int(ev.get("seq") or 0)
                if s > max_seq:
                    max_seq = s
            if max_seq > 0:
                cur = next(self._seq)
                self._seq = itertools.count(max(cur, max_seq + 1))
            return max_seq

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

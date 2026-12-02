"""Crash-safe persistence for aiui-code runs, sub-agents, follow-up queues, events & FTS5 search.

Combines:
- PraisonAIUI's ``SQLitePluginStore`` (WAL SQLite + BM25 FTS5 index) for instant sidebar,
  pin/archive, unread receipts, follow-up queue durability, and <5 ms full-text search.
- Per-run append-only ``events.jsonl`` + out-of-band ``tool-results/<seq>.txt`` offloading
  for crash-safe replay without bloating SQLite or WebSocket payloads.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from aiui_code.security import validate_slug

_OFFLOAD_THRESHOLD = 8192
_SAFE_ID_RE = re.compile(r"^[A-Za-z0-9._-]{1,80}$")


def _safe_run_id(run_id: str) -> str:
    clean = (run_id or "").strip()
    if not _SAFE_ID_RE.match(clean) or ".." in clean:
        return validate_slug(clean, field="run_id")
    return clean


class _FallbackStore:
    """Minimal in-memory fallback when an older aiui wheel without SQLitePluginStore is installed."""

    def __init__(self) -> None:
        self._data: dict[str, Any] = {}
        self._text: dict[str, str] = {}

    def get(self, key: str, default: Any = None) -> Any:
        return self._data.get(key, default)

    def set(self, key: str, value: Any, *, search_text: str | None = None) -> None:
        self._data[key] = value
        self._text[key] = (search_text or json.dumps(value)).lower()

    def delete(self, key: str) -> bool:
        self._text.pop(key, None)
        return self._data.pop(key, None) is not None

    def list_prefix(self, prefix: str = "") -> list[tuple[str, Any]]:
        return sorted((k, v) for k, v in self._data.items() if not prefix or k.startswith(prefix))

    def search(self, query: str, *, prefix: str = "", limit: int = 20) -> list[tuple[str, Any]]:
        tokens = [t.lower() for t in re.findall(r"[A-Za-z0-9_]+", query or "")]
        if not tokens:
            return self.list_prefix(prefix)[:limit]
        out = []
        for k, v in self._data.items():
            if prefix and not k.startswith(prefix):
                continue
            hay = self._text.get(k, "")
            if all(t in hay or t in k.lower() for t in tokens):
                out.append((k, v))
        return out[:limit]


class CodePersistence:
    """Durable store for runs, sub-agents, follow-up queues, read receipts & append-only logs."""

    def __init__(self, state_dir: Path | None) -> None:
        self._dir = Path(state_dir) if state_dir is not None else None
        self._store: Any
        if self._dir is not None:
            self._dir.mkdir(parents=True, exist_ok=True)
            db_path = self._dir / "index.sqlite"
            try:
                from praisonaiui.plugin_store import SQLitePluginStore

                self._store = SQLitePluginStore(db_path, namespace="aiui-code")
            except Exception:
                self._store = _FallbackStore()
        else:
            self._store = _FallbackStore()

    @property
    def enabled(self) -> bool:
        return self._dir is not None

    def _run_dir(self, run_id: str) -> Path | None:
        if self._dir is None:
            return None
        d = self._dir / "runs" / _safe_run_id(run_id)
        d.mkdir(parents=True, exist_ok=True)
        return d

    # --- Runs & FTS5 Search ---
    def save_run(self, run_dict: dict[str, Any], *, extra_search_text: str = "") -> None:
        run_id = str(run_dict["id"])
        search_parts = [
            str(run_dict.get("title") or ""),
            str(run_dict.get("workspace_name") or ""),
            str(run_dict.get("branch") or ""),
            str(run_dict.get("engine") or ""),
            str(run_dict.get("preview") or ""),
            extra_search_text,
        ]
        search_body = " ".join(p for p in search_parts if p).strip()
        try:
            self._store.set(f"run:{run_id}", run_dict, search_text=search_body)
        except TypeError:
            self._store.set(f"run:{run_id}", run_dict)

    def load_runs(self) -> list[dict[str, Any]]:
        return [v for _, v in self._store.list_prefix("run:") if isinstance(v, dict)]

    def delete_run(self, run_id: str) -> None:
        self._store.delete(f"run:{run_id}")
        self._store.delete(f"subs:{run_id}")
        self._store.delete(f"queue:{run_id}")
        self._store.delete(f"receipt:{run_id}")

    def search_runs(self, query: str, *, limit: int = 20) -> list[dict[str, Any]]:
        raw = (query or "").strip()
        if not raw:
            return self.load_runs()[:limit]
        tokens = [t.lower() for t in re.findall(r"[A-Za-z0-9_]+", raw)]
        if not tokens:
            # Non-empty punctuation-only query: literal substring match instead of returning all runs.
            needle = raw.lower()
            matched = [r for r in self.load_runs() if needle in json.dumps(r).lower()]
            return matched[:limit]
        if hasattr(self._store, "search"):
            hits = self._store.search(raw, prefix="run:", limit=limit)
            return [v for _, v in hits if isinstance(v, dict)]
        matched = []
        for r in self.load_runs():
            hay = json.dumps(r).lower()
            if all(t in hay for t in tokens):
                matched.append(r)
        return matched[:limit]

    # --- Sub-agents & Follow-up Queue ---
    def save_subagents(self, run_id: str, subagents: list[dict[str, Any]]) -> None:
        self._store.set(f"subs:{run_id}", subagents)

    def load_subagents(self, run_id: str) -> list[dict[str, Any]]:
        val = self._store.get(f"subs:{run_id}", [])
        return val if isinstance(val, list) else []

    def save_queue(self, run_id: str, queued: list[dict[str, Any]]) -> None:
        self._store.set(f"queue:{run_id}", queued)

    def load_queue(self, run_id: str) -> list[dict[str, Any]]:
        val = self._store.get(f"queue:{run_id}", [])
        return val if isinstance(val, list) else []

    # --- Unread Receipts ---
    def save_read_seq(self, run_id: str, seq: int) -> None:
        self._store.set(f"receipt:{run_id}", {"last_read_seq": int(seq)})

    def load_read_seq(self, run_id: str) -> int:
        val = self._store.get(f"receipt:{run_id}")
        if isinstance(val, dict):
            return int(val.get("last_read_seq") or 0)
        return 0

    # --- Append-only events.jsonl & Out-of-Band Tool Output Offloading ---
    def offload_tool_output(self, run_id: str, seq: int, text: str, *, threshold: int = _OFFLOAD_THRESHOLD) -> tuple[str, str]:
        """Offload bulky tool output (>threshold chars) to ``runs/<id>/tool-results/<seq>.txt``."""
        if not text or len(text) <= threshold:
            return text, ""
        run_dir = self._run_dir(run_id)
        if run_dir is None:
            return text[:threshold] + f"\n… [truncated {len(text) - threshold} chars]", ""
        out_dir = run_dir / "tool-results"
        out_dir.mkdir(parents=True, exist_ok=True)
        out_file = out_dir / f"{int(seq)}.txt"
        out_file.write_text(text, encoding="utf-8")
        preview = text[:1200] + f"\n… [offloaded {len(text)} chars → {out_file}]"
        return preview, str(out_file)

    def read_tool_output(self, run_id: str, seq: int) -> str | None:
        """Read an offloaded tool output strictly from ``runs/<run_id>/tool-results/<seq>.txt``."""
        if self._dir is None or seq <= 0:
            return None
        path = self._dir / "runs" / _safe_run_id(run_id) / "tool-results" / f"{int(seq)}.txt"
        if not path.is_file():
            return None
        return path.read_text(encoding="utf-8", errors="replace")

    def append_event(self, run_id: str, event: dict[str, Any]) -> None:
        run_dir = self._run_dir(run_id)
        if run_dir is None:
            return
        log_path = run_dir / "events.jsonl"
        with log_path.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(event, separators=(",", ":")) + "\n")

    def load_events(self, run_id: str, *, limit: int = 500) -> list[dict[str, Any]]:
        run_dir = self._run_dir(run_id)
        if run_dir is None:
            return []
        log_path = run_dir / "events.jsonl"
        if not log_path.is_file():
            return []
        out: list[dict[str, Any]] = []
        for line in log_path.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = line.strip()
            if not line:
                continue
            try:
                obj = json.loads(line)
                if isinstance(obj, dict):
                    out.append(obj)
            except ValueError:
                continue
        return out[-limit:] if limit and len(out) > limit else out


__all__ = ["CodePersistence"]

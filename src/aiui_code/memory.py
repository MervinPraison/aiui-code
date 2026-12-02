"""Project-scoped ``MEMORY.md`` index + topic ``.md`` memory store for aiui-code.

Modeled on Claude Code's ``projects/<cwd>/memory/MEMORY.md`` index pattern:
- Keeps a tiny, human-editable, prefix-cacheable ``MEMORY.md`` table of contents
  that points to concise topic ``.md`` files (build/test commands, conventions, gotchas).
- Automatically skips ephemeral ``/tmp`` / ``/private/tmp`` paths so scratch runs
  never create stale memory directories.
"""

from __future__ import annotations

import hashlib
import re
import tempfile
from pathlib import Path

from aiui_code.security import validate_slug

_TMP_PREFIXES = ("/tmp/", "/private/tmp/", str(Path(tempfile.gettempdir()).resolve()) + "/")


def _is_ephemeral_path(workspace_path: Path | str) -> bool:
    s = str(Path(workspace_path).expanduser().resolve())
    return any(s.startswith(p) or s == p.rstrip("/") for p in _TMP_PREFIXES)


def _project_slug(workspace_path: Path | str) -> str:
    resolved = Path(workspace_path).expanduser().resolve()
    stem = re.sub(r"[^a-zA-Z0-9._-]+", "-", resolved.name).strip("-").lower() or "workspace"
    digest = hashlib.sha256(str(resolved).encode("utf-8")).hexdigest()[:8]
    return f"{stem[:32]}-{digest}"


class ProjectMemoryStore:
    """Manages per-workspace ``MEMORY.md`` index + topic markdown files."""

    def __init__(self, state_dir: Path | None) -> None:
        self._root = (Path(state_dir) / "memory") if state_dir is not None else None

    def _dir_for(self, workspace_path: Path | str, *, create: bool = False) -> Path | None:
        if self._root is None or _is_ephemeral_path(workspace_path):
            return None
        d = self._root / _project_slug(workspace_path)
        if create:
            d.mkdir(parents=True, exist_ok=True)
        return d

    def load_index(self, workspace_path: Path | str, *, max_chars: int = 3000) -> str:
        """Return the workspace's ``MEMORY.md`` table of contents (empty string if none)."""
        d = self._dir_for(workspace_path, create=False)
        if d is None:
            return ""
        idx = d / "MEMORY.md"
        if not idx.is_file():
            return ""
        return idx.read_text(encoding="utf-8", errors="replace").strip()[:max_chars]

    def list_topics(self, workspace_path: Path | str) -> list[str]:
        d = self._dir_for(workspace_path, create=False)
        if d is None or not d.is_dir():
            return []
        return sorted(p.stem for p in d.glob("*.md") if p.name != "MEMORY.md")

    def read_topic(self, workspace_path: Path | str, topic: str) -> str:
        d = self._dir_for(workspace_path, create=False)
        if d is None:
            return ""
        slug = validate_slug(topic.replace(".md", "").strip().lower().replace(" ", "-"), field="memory topic")
        path = d / f"{slug}.md"
        if not path.is_file():
            return ""
        return path.read_text(encoding="utf-8", errors="replace")

    def save_topic(self, workspace_path: Path | str, topic: str, summary: str, content: str) -> dict[str, str]:
        d = self._dir_for(workspace_path, create=True)
        if d is None:
            return {"saved": "false", "reason": "Memory disabled for ephemeral temp workspace"}
        slug = validate_slug(topic.replace(".md", "").strip().lower().replace(" ", "-"), field="memory topic")
        topic_path = d / f"{slug}.md"
        clean_summary = " ".join((summary or slug).split())[:140]
        topic_path.write_text(
            f"# {slug}\n\n{content.strip()}\n",
            encoding="utf-8",
        )
        # Update MEMORY.md index cleanly without duplicating entries.
        idx_path = d / "MEMORY.md"
        entries: dict[str, str] = {}
        if idx_path.is_file():
            for line in idx_path.read_text(encoding="utf-8", errors="replace").splitlines():
                m = re.match(r"^- \[([^\]]+)\]\(([^)]+)\)\s*[—-]\s*(.+)$", line.strip())
                if m:
                    entries[m.group(1)] = m.group(3).strip()
        entries[slug] = clean_summary
        lines = ["# Project Memory Index", ""]
        for k in sorted(entries):
            lines.append(f"- [{k}]({k}.md) — {entries[k]}")
        idx_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        return {"saved": "true", "topic": slug, "path": str(topic_path)}


__all__ = ["ProjectMemoryStore"]

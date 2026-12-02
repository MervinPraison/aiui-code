"""Allowlisted local workspace registry with canonical containment and git detection."""

from __future__ import annotations

import hashlib
import json
import os
import subprocess
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from aiui_code.security import SecurityError, resolve_within_root, safe_git_env


def default_state_dir() -> Path:
    """Return the persistent state dir for aiui-code (respects AIUI_CODE_DATA_DIR / AIUI_DATA_DIR)."""
    override = os.environ.get("AIUI_CODE_DATA_DIR") or os.environ.get("AIUI_DATA_DIR")
    if override:
        return Path(override).expanduser() / "aiui-code"
    return Path.home() / ".praisonai" / "aiui-code"


def _workspace_id(resolved: Path) -> str:
    digest = hashlib.sha256(str(resolved).encode("utf-8")).hexdigest()[:12]
    stem = "".join(ch if ch.isalnum() or ch in "-_" else "-" for ch in resolved.name).strip("-_")
    prefix = (stem or "ws")[:24].lower()
    return f"{prefix}-{digest}"


def _detect_git(root: Path) -> tuple[bool, str]:
    """Return ``(is_git, branch_name)`` without blocking or prompting."""
    try:
        res = subprocess.run(
            ["git", "rev-parse", "--is-inside-work-tree"],
            cwd=str(root),
            capture_output=True,
            text=True,
            timeout=5,
            env=safe_git_env(),
            check=False,
        )
        if res.returncode != 0 or res.stdout.strip().lower() != "true":
            return False, ""
        br = subprocess.run(
            ["git", "rev-parse", "--abbrev-ref", "HEAD"],
            cwd=str(root),
            capture_output=True,
            text=True,
            timeout=5,
            env=safe_git_env(),
            check=False,
        )
        return True, br.stdout.strip() if br.returncode == 0 else ""
    except (OSError, subprocess.SubprocessError):
        return False, ""


@dataclass
class WorkspaceRecord:
    id: str
    name: str
    path: str
    is_git: bool
    branch: str
    added_at: str

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


class WorkspaceRegistry:
    """Manages allowlisted workspace roots on disk and in memory."""

    def __init__(
        self,
        *,
        state_dir: Path | None = None,
        allow_web_add: bool = True,
    ) -> None:
        self._state_dir = state_dir or default_state_dir()
        self._store_path = self._state_dir / "workspaces.json"
        self.allow_web_add = allow_web_add
        self._workspaces: dict[str, WorkspaceRecord] = {}
        self._load()

    def _load(self) -> None:
        if not self._store_path.exists():
            return
        try:
            raw = json.loads(self._store_path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            return
        if not isinstance(raw, list):
            return
        for item in raw:
            if not isinstance(item, dict) or not item.get("path"):
                continue
            p = Path(item["path"]).expanduser().resolve(strict=False)
            if not p.is_dir():
                continue
            is_git, branch = _detect_git(p)
            ws_id = str(item.get("id") or _workspace_id(p))
            self._workspaces[ws_id] = WorkspaceRecord(
                id=ws_id,
                name=str(item.get("name") or p.name),
                path=str(p),
                is_git=is_git,
                branch=branch,
                added_at=str(item.get("added_at") or datetime.now(timezone.utc).isoformat()),
            )

    def _save(self) -> None:
        self._state_dir.mkdir(parents=True, exist_ok=True)
        payload = [w.to_dict() for w in self._workspaces.values()]
        tmp = self._store_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(payload, indent=2), encoding="utf-8")
        tmp.replace(self._store_path)

    def add(self, path: Path | str, *, name: str | None = None, from_web: bool = False) -> WorkspaceRecord:
        if from_web and not self.allow_web_add:
            raise SecurityError(
                "Adding new workspaces via the web UI is disabled on non-loopback servers. "
                "Register workspaces via --workspace on the CLI."
            )
        resolved = Path(path).expanduser().resolve(strict=False)
        if not resolved.exists() or not resolved.is_dir():
            raise ValueError(f"Workspace path is not an existing directory: {path!r}")
        ws_id = _workspace_id(resolved)
        is_git, branch = _detect_git(resolved)
        record = WorkspaceRecord(
            id=ws_id,
            name=(name or resolved.name).strip() or resolved.name,
            path=str(resolved),
            is_git=is_git,
            branch=branch,
            added_at=datetime.now(timezone.utc).isoformat(),
        )
        self._workspaces[ws_id] = record
        self._save()
        return record

    def remove(self, workspace_id: str, *, from_web: bool = False) -> bool:
        if from_web and not self.allow_web_add:
            raise SecurityError(
                "Modifying workspaces via the web UI is disabled on non-loopback servers."
            )
        if workspace_id not in self._workspaces:
            return False
        del self._workspaces[workspace_id]
        self._save()
        return True

    def get(self, workspace_id: str) -> WorkspaceRecord | None:
        rec = self._workspaces.get(workspace_id)
        if rec is None:
            return None
        p = Path(rec.path)
        if p.is_dir():
            is_git, branch = _detect_git(p)
            rec.is_git = is_git
            rec.branch = branch
        return rec

    def list(self) -> list[WorkspaceRecord]:
        out: list[WorkspaceRecord] = []
        for ws_id in list(self._workspaces):
            rec = self.get(ws_id)
            if rec is not None:
                out.append(rec)
        return out

    def resolve_path(self, workspace_id: str, rel_path: str) -> Path:
        rec = self.get(workspace_id)
        if rec is None:
            raise KeyError(f"Unknown workspace: {workspace_id!r}")
        return resolve_within_root(rec.path, rel_path)

    def list_files(self, workspace_id: str, *, rel_dir: str = ".", limit: int = 300) -> list[dict[str, Any]]:
        """List non-ignored files inside the workspace for @file autocomplete."""
        rec = self.get(workspace_id)
        if rec is None:
            raise KeyError(f"Unknown workspace: {workspace_id!r}")
        root = Path(rec.path)
        base = resolve_within_root(root, rel_dir)
        skip_dirs = {
            ".git",
            "node_modules",
            "__pycache__",
            ".venv",
            ".mypy_cache",
            ".pytest_cache",
            ".ruff_cache",
            "dist",
            "build",
        }
        skip_files = {".DS_Store", ".coverage", ".env"}
        skip_exts = {
            ".pyc",
            ".pyo",
            ".db",
            ".db-wal",
            ".db-shm",
            ".sqlite",
            ".sqlite3",
            ".so",
            ".dylib",
            ".dll",
            ".exe",
            ".png",
            ".jpg",
            ".jpeg",
            ".gif",
            ".webp",
            ".ico",
            ".pdf",
            ".zip",
            ".tar",
            ".gz",
            ".woff",
            ".woff2",
            ".ttf",
        }
        results: list[dict[str, Any]] = []
        for cur_root, dirs, files in os.walk(base):
            dirs[:] = sorted(
                (d for d in dirs if d not in skip_dirs and not d.startswith(".praisonai")),
                key=lambda d: (d.startswith("."), d.lower()),
            )
            visible_files = sorted(
                (
                    f
                    for f in files
                    if f not in skip_files
                    and not f.startswith(".env.")
                    and Path(f).suffix.lower() not in skip_exts
                ),
                key=lambda f: (f.startswith("."), f.lower()),
            )
            for fname in visible_files:
                full = Path(cur_root) / fname
                try:
                    resolved = resolve_within_root(root, full)
                    rel = resolved.relative_to(root).as_posix()
                except (SecurityError, ValueError):
                    continue
                results.append(
                    {
                        "name": fname,
                        "path": rel,
                        "is_dir": False,
                        "size": full.stat().st_size if full.exists() else 0,
                    }
                )
                if len(results) >= limit:
                    return results
        return results

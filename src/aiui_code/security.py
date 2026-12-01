"""Workspace containment, safe subprocess execution, and bind/auth guards."""

from __future__ import annotations

import asyncio
import ipaddress
import os
import re
from collections.abc import Sequence
from pathlib import Path

_LOOPBACK_HOSTS = frozenset({"127.0.0.1", "localhost", "::1"})
_SAFE_SLUG_RE = re.compile(r"^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$")

try:
    from praisonaiui.security import (
        SecurityError,
        is_loopback_host,
        resolve_within_root,
    )
except ImportError:  # pragma: no cover - fallback for older aiui wheels

    class SecurityError(ValueError):  # type: ignore[no-redef]
        """Raised when a workspace, path, or bind security boundary is violated."""

    def is_loopback_host(host: str) -> bool:
        """Return True only for loopback bind addresses."""
        h = (host or "").strip().lower()
        if h in _LOOPBACK_HOSTS:
            return True
        try:
            return ipaddress.ip_address(h).is_loopback
        except ValueError:
            return False

    def resolve_within_root(root: Path | str, target: Path | str) -> Path:
        """Resolve ``target`` strictly inside ``root``, blocking ``..`` and symlink escapes."""
        root_resolved = Path(root).expanduser().resolve(strict=False)
        raw = Path(target)
        candidate = (raw if raw.is_absolute() else (root_resolved / raw)).resolve(strict=False)
        try:
            candidate.relative_to(root_resolved)
        except ValueError as exc:
            raise SecurityError(f"Path {str(target)!r} escapes workspace root {str(root_resolved)!r}") from exc
        return candidate


def enforce_bind_security(host: str, *, require_auth: bool = False) -> None:
    """Refuse non-loopback binds unless token authentication is configured."""
    if is_loopback_host(host):
        return
    token = (os.environ.get("GATEWAY_AUTH_TOKEN") or "").strip()
    token_required = os.environ.get("AIUI_REQUIRE_TOKEN", "").strip().lower() in {
        "1",
        "true",
        "yes",
    }
    if not token or not (require_auth or token_required):
        raise SecurityError(
            f"Refusing to bind aiui-code to non-loopback host {host!r} without GATEWAY_AUTH_TOKEN and auth enabled. "
            "Set GATEWAY_AUTH_TOKEN and AIUI_REQUIRE_TOKEN=1 (or pass --require-auth)."
        )


def validate_slug(value: str, *, field: str = "slug") -> str:
    """Validate a safe branch/worktree/run identifier (no slashes, spaces, or traversal)."""
    s = (value or "").strip()
    if not _SAFE_SLUG_RE.fullmatch(s) or ".." in s:
        raise SecurityError(f"Invalid {field}: {value!r}")
    return s


def safe_git_env() -> dict[str, str]:
    """Subprocess environment for non-interactive git commands."""
    env = dict(os.environ)
    env["GIT_TERMINAL_PROMPT"] = "0"
    env["GCM_INTERACTIVE"] = "never"
    return env


async def run_argv(
    argv: Sequence[str],
    *,
    cwd: Path | str,
    timeout: float = 30.0,
    env: dict[str, str] | None = None,
) -> tuple[int, str, str]:
    """Run a subprocess strictly via argv list (``shell=False``) with timeout."""
    if not argv:
        raise SecurityError("Empty command argv")
    proc = await asyncio.create_subprocess_exec(
        *[str(a) for a in argv],
        cwd=str(cwd),
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
        env=env if env is not None else safe_git_env(),
    )
    try:
        out_b, err_b = await asyncio.wait_for(proc.communicate(), timeout=timeout)
    except asyncio.TimeoutError as exc:
        proc.kill()
        await proc.wait()
        raise TimeoutError(f"Command timed out after {timeout}s: {argv[0]}") from exc
    return (
        int(proc.returncode or 0),
        out_b.decode("utf-8", errors="replace"),
        err_b.decode("utf-8", errors="replace"),
    )

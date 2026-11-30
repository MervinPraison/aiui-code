"""Security boundary tests for aiui-code."""

from __future__ import annotations

from pathlib import Path

import pytest

from aiui_code.approvals import user_permissions_dir
from aiui_code.security import (
    SecurityError,
    enforce_bind_security,
    is_loopback_host,
    resolve_within_root,
    validate_slug,
)
from aiui_code.workspaces import WorkspaceRegistry


def test_path_traversal_and_symlink_escape_blocked(tmp_path: Path):
    ws = tmp_path / "repo"
    outside = tmp_path / "secret"
    ws.mkdir()
    outside.mkdir()
    secret_file = outside / "token.txt"
    secret_file.write_text("top-secret", encoding="utf-8")

    # Normal relative path succeeds
    ok = resolve_within_root(ws, "src/app.py")
    assert ok == (ws / "src" / "app.py").resolve()

    # Traversal blocked
    with pytest.raises(SecurityError):
        resolve_within_root(ws, "../secret/token.txt")

    # Absolute path outside root blocked
    with pytest.raises(SecurityError):
        resolve_within_root(ws, str(secret_file))

    # Symlink escape blocked
    link = ws / "escape_link"
    link.symlink_to(outside)
    with pytest.raises(SecurityError):
        resolve_within_root(ws, "escape_link/token.txt")


def test_bind_security_requires_auth_for_non_loopback(monkeypatch):
    assert is_loopback_host("127.0.0.1") is True
    assert is_loopback_host("localhost") is True
    assert is_loopback_host("::1") is True
    assert is_loopback_host("0.0.0.0") is False

    monkeypatch.delenv("GATEWAY_AUTH_TOKEN", raising=False)
    monkeypatch.delenv("AIUI_REQUIRE_TOKEN", raising=False)

    enforce_bind_security("127.0.0.1")  # Loopback allowed without token
    with pytest.raises(SecurityError):
        enforce_bind_security("0.0.0.0")
    # Passing require_auth=True without GATEWAY_AUTH_TOKEN must still fail closed
    with pytest.raises(SecurityError):
        enforce_bind_security("0.0.0.0", require_auth=True)

    monkeypatch.setenv("GATEWAY_AUTH_TOKEN", "secret-token")
    monkeypatch.setenv("AIUI_REQUIRE_TOKEN", "1")
    enforce_bind_security("0.0.0.0")


def test_web_add_workspace_blocked_when_disabled(tmp_path: Path):
    repo = tmp_path / "repo"
    repo.mkdir()
    reg = WorkspaceRegistry(state_dir=tmp_path / "state", allow_web_add=False)

    # CLI add works
    rec = reg.add(repo, from_web=False)
    assert rec.name == "repo"

    # Web add and web remove are both rejected when disabled
    with pytest.raises(SecurityError):
        reg.add(repo, from_web=True)
    with pytest.raises(SecurityError):
        reg.remove(rec.id, from_web=True)


def test_permissions_dir_is_outside_repo(tmp_path: Path):
    repo = tmp_path / "untrusted-repo"
    repo.mkdir()
    perm_dir = user_permissions_dir(repo).resolve()
    with pytest.raises(ValueError):
        perm_dir.relative_to(repo.resolve())


def test_slug_validation():
    assert validate_slug("run-abc123") == "run-abc123"
    for bad in ["../evil", "a/b", "has space", "", "..", "-leading"]:
        with pytest.raises(SecurityError):
            validate_slug(bad)

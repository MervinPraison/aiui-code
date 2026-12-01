"""PraisonAIUI plugin contract, strict CSP, HTTP/WS routes, and auth enforcement tests."""

from __future__ import annotations

import subprocess
from pathlib import Path

import pytest
from praisonaiui.testing import plugin_test_client
from starlette.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from aiui_code.plugin import CodePlugin
from aiui_code.server import create_code_app


def _init_repo(repo: Path) -> None:
    repo.mkdir(parents=True, exist_ok=True)
    subprocess.run(["git", "init", "-b", "main"], cwd=repo, check=True, capture_output=True)
    subprocess.run(["git", "config", "user.email", "test@praison.ai"], cwd=repo, check=True)
    subprocess.run(["git", "config", "user.name", "Praison Test"], cwd=repo, check=True)
    (repo / "README.md").write_text("# Demo\n", encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=repo, check=True)
    subprocess.run(["git", "commit", "-m", "init"], cwd=repo, check=True, capture_output=True)


def test_plugin_contract_manifest_sri_routes_and_ws(tmp_path: Path):
    repo = tmp_path / "demo-repo"
    _init_repo(repo)
    plugin = CodePlugin(state_dir=tmp_path / "state")
    plugin.services.workspaces.add(repo)

    with plugin_test_client(plugin) as harness:
        harness.assert_contract()

        # Verify built versioned ESM + CSS static assets are served (cache-busted per version)
        from aiui_code import __version__

        js_res = harness.client.get(f"/_plugins/code/code-{__version__}.js")
        assert js_res.status_code == 200
        assert "registerPage" in js_res.text

        css_res = harness.client.get(f"/_plugins/code/code-{__version__}.css")
        assert css_res.status_code == 200
        assert ".ac-shell" in css_res.text

        # Verify HTTP API routes
        health = harness.client.get("/api/plugins/code/health")
        assert health.status_code == 200
        assert health.json()["workspaces"] == 1
        assert health.json()["terminal_enabled"] is False

        ws_list = harness.client.get("/api/plugins/code/workspaces").json()["workspaces"]
        ws_id = ws_list[0]["id"]

        # Create a mock run and read its event replay over WebSocket
        created = harness.client.post(
            "/api/plugins/code/runs",
            json={"workspace_id": ws_id, "prompt": "Say hi", "engine": "mock", "worktree": False},
        )
        assert created.status_code == 201
        run_id = created.json()["id"]

        with harness.client.websocket_connect(f"/api/plugins/code/ws/runs/{run_id}") as sock:
            first = sock.receive_json()
            assert first["run_id"] == run_id
            assert first["type"] == "run.started"

        # PTY terminal is disabled by default -> rejected with close code 4403
        with pytest.raises(WebSocketDisconnect) as exc_info:
            with harness.client.websocket_connect(f"/api/plugins/code/ws/pty/{ws_id}"):
                pass
        assert exc_info.value.code == 4403


def test_create_code_app_strict_csp_and_auth_enforcement(tmp_path: Path):
    repo = tmp_path / "demo-repo"
    _init_repo(repo)

    app = create_code_app(workspaces=[repo], require_auth=True, state_dir=tmp_path / "state")
    with TestClient(app) as client:
        # Unauthenticated API call denied (R8)
        assert client.get("/api/plugins/code/health").status_code == 401
        assert client.get("/api/plugins/code/workspaces").status_code == 401

        # Shell HTML carries strict CSP header with connect-src ws:/wss:
        page = client.get("/code")
        assert page.status_code == 200
        csp = page.headers.get("content-security-policy", "")
        assert "default-src 'self'" in csp
        assert "ws:" in csp and "wss:" in csp

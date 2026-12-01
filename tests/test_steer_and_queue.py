"""End-to-end tests for mid-flight Steer vs Follow-up Queue in aiui-code (REST, CLI, MCP)."""

from __future__ import annotations

import time
from pathlib import Path

from starlette.testclient import TestClient
from typer.testing import CliRunner

from aiui_code.server import create_code_app


def _make_app(tmp_path: Path):
    ws = tmp_path / "repo"
    ws.mkdir()
    (ws / "app.py").write_text("print('v1')\n", encoding="utf-8")
    return create_code_app(workspaces=[str(ws)], state_dir=tmp_path / "state")


def test_queue_waits_for_current_task_then_runs_fifo(tmp_path: Path):
    app = _make_app(tmp_path)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        run = client.post(
            "/api/plugins/code/runs",
            json={
                "workspace_id": ws_id,
                "prompt": "[SLOW] First long task",
                "engine": "mock",
                "busy_mode": "queue",
                "worktree": False,
            },
        ).json()
        run_id = run["id"]
        assert run["busy_mode"] == "queue"

        # Queue two follow-up tasks while the first task is running.
        q1 = client.post(f"/api/plugins/code/runs/{run_id}/queue", json={"text": "Second queued task"})
        assert q1.status_code == 201
        q2 = client.post(f"/api/plugins/code/runs/{run_id}/queue", json={"text": "Third task to cancel"})
        assert q2.status_code == 201
        id2 = q2.json()["item"]["id"]

        # Remove the third task before it runs.
        rm = client.delete(f"/api/plugins/code/runs/{run_id}/queue/{id2}")
        assert rm.status_code == 200
        assert rm.json()["queued_count"] == 1

        # Wait for first + second task to both complete cleanly in FIFO order.
        deadline = time.time() + 5.0
        detail = None
        while time.time() < deadline:
            detail = client.get(f"/api/plugins/code/runs/{run_id}").json()
            if detail["run"]["status"] == "completed" and detail["run"]["queued_count"] == 0:
                break
            time.sleep(0.05)

        assert detail is not None
        assert detail["run"]["status"] == "completed"
        completed_texts = [ev["payload"]["text"] for ev in detail["events"] if ev["type"] == "message.completed"]
        assert any("First long task" in t for t in completed_texts)
        assert any("Second queued task" in t for t in completed_texts)
        assert not any("Third task to cancel" in t for t in completed_texts)


def test_live_steer_and_promote_queued_and_mcp_and_cli(tmp_path: Path, monkeypatch):
    app = _make_app(tmp_path)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        run_id = client.post(
            "/api/plugins/code/runs",
            json={"workspace_id": ws_id, "prompt": "[SLOW] Main work", "engine": "mock", "worktree": False},
        ).json()["id"]

        # Switch busy_mode dynamically.
        bm = client.post(f"/api/plugins/code/runs/{run_id}/busy-mode", json={"busy_mode": "queue"})
        assert bm.status_code == 200
        assert bm.json()["busy_mode"] == "queue"

        # Enqueue via MCP, then promote to Steer via MCP.
        q_mcp = client.post(
            "/api/plugins/code/mcp",
            json={"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "code_queue_message", "arguments": {"run_id": run_id, "text": "Use async helpers"}}},
        ).json()
        assert q_mcp["result"]["isError"] is False
        item_id = q_mcp["result"]["structuredContent"]["item"]["id"]

        p_mcp = client.post(
            "/api/plugins/code/mcp",
            json={"jsonrpc": "2.0", "id": 2, "method": "tools/call", "params": {"name": "code_promote_queued_message", "arguments": {"run_id": run_id, "item_id": item_id}}},
        ).json()
        assert p_mcp["result"]["isError"] is False
        assert p_mcp["result"]["structuredContent"]["steered"] is True
        assert p_mcp["result"]["structuredContent"]["queued_count"] == 0

        # Verify CLI queue + busy-mode commands.
        from aiui_code.client import CodeClient
        from aiui_code.server import build_cli

        def _fake_request(self, method, path, *, query=None, body=None):
            resp = client.request(method, f"/api/plugins/code{path}", params=query, json=body)
            assert resp.status_code < 400, resp.text
            return resp.json()

        monkeypatch.setattr(CodeClient, "_request", _fake_request)
        cli = build_cli()
        runner = CliRunner()
        res = runner.invoke(cli, ["runs", "busy-mode", run_id, "steer", "--json"])
        assert res.exit_code == 0, res.output
        assert '"busy_mode": "steer"' in res.output

"""End-to-end tests for background/foreground sub-agents in aiui-code (REST, CLI, MCP)."""

from __future__ import annotations

import time
from pathlib import Path

from starlette.testclient import TestClient
from typer.testing import CliRunner

from aiui_code.server import create_code_app


def _make_app(tmp_path: Path):
    ws = tmp_path / "repo"
    ws.mkdir()
    (ws / "app.py").write_text("print('hi')\n", encoding="utf-8")
    app = create_code_app(workspaces=[str(ws)], state_dir=tmp_path / "state")
    return app, ws


def test_background_subagent_does_not_block_main_agent(tmp_path: Path):
    app, _ = _make_app(tmp_path)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        run = client.post(
            "/api/plugins/code/runs",
            json={"workspace_id": ws_id, "prompt": "Start main session", "engine": "mock", "worktree": False},
        ).json()
        run_id = run["id"]
        assert run["subagent_mode"] == "background"

        # Wait for initial main turn to finish.
        for _ in range(40):
            if client.get(f"/api/plugins/code/runs/{run_id}").json()["run"]["status"] == "completed":
                break
            time.sleep(0.02)

        # Spawn a slow background sub-agent (default mode = background).
        spawn = client.post(
            f"/api/plugins/code/runs/{run_id}/subagents",
            json={"name": "auditor", "task": "[SLOW] Audit security routes"},
        )
        assert spawn.status_code == 202
        sub = spawn.json()["subagent"]
        assert sub["mode"] == "background"
        assert sub["background"] is True
        assert sub["status"] == "running"
        assert spawn.json()["active_subagents"] == 1

        # Main agent stays unblocked: user can keep texting the main agent while sub-agent works!
        follow = client.post(
            f"/api/plugins/code/runs/{run_id}/message",
            json={"text": "While auditor works, summarize app.py"},
        )
        assert follow.status_code == 200

        # Live sub-agent count is reported on both list_subagents and get_run.
        sub_list = client.get(f"/api/plugins/code/runs/{run_id}/subagents").json()
        assert sub_list["active_subagents"] == 1
        assert sub_list["total_subagents"] == 1

        # Cancel the slow sub-agent cleanly.
        cancelled = client.post(f"/api/plugins/code/runs/{run_id}/subagents/{sub['id']}/cancel")
        assert cancelled.status_code == 200
        assert cancelled.json()["subagent"]["status"] == "cancelled"


def test_foreground_subagent_and_followup_message_and_mcp(tmp_path: Path):
    app, _ = _make_app(tmp_path)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        run_id = client.post(
            "/api/plugins/code/runs",
            json={
                "workspace_id": ws_id,
                "prompt": "Delegate [SUBAGENT_FG:reviewer=Check diff]",
                "engine": "mock",
                "subagent_mode": "foreground",
                "worktree": False,
            },
        ).json()["id"]

        for _ in range(50):
            detail = client.get(f"/api/plugins/code/runs/{run_id}").json()
            if detail["run"]["status"] == "completed":
                break
            time.sleep(0.02)

        detail = client.get(f"/api/plugins/code/runs/{run_id}").json()
        assert detail["run"]["subagent_mode"] == "foreground"
        assert len(detail["subagents"]) == 1
        sub_id = detail["subagents"][0]["id"]
        assert detail["subagents"][0]["status"] == "completed"

        # Toggle mode to background and back cleanly.
        toggled = client.post(f"/api/plugins/code/runs/{run_id}/subagents/mode", json={"subagent_mode": "background"})
        assert toggled.status_code == 200
        assert toggled.json()["subagent_mode"] == "background"

        # Send direct follow-up message to the sub-agent (foreground so immediate reply).
        msg = client.post(
            f"/api/plugins/code/runs/{run_id}/subagents/{sub_id}/message",
            json={"text": "Also check error paths", "background": False},
        )
        assert msg.status_code == 200
        assert "Also check error paths" in msg.json()["subagent"]["output"]
        assert len(msg.json()["subagent"]["messages"]) == 4

        # Embedded HTTP MCP parity: code_list_subagents + code_spawn_subagent.
        mcp_list = client.post(
            "/api/plugins/code/mcp",
            json={"jsonrpc": "2.0", "id": 1, "method": "tools/call", "params": {"name": "code_list_subagents", "arguments": {"run_id": run_id}}},
        ).json()
        assert mcp_list["result"]["isError"] is False
        assert mcp_list["result"]["structuredContent"]["total_subagents"] == 1

        mcp_spawn = client.post(
            "/api/plugins/code/mcp",
            json={
                "jsonrpc": "2.0",
                "id": 2,
                "method": "tools/call",
                "params": {
                    "name": "code_spawn_subagent",
                    "arguments": {"run_id": run_id, "name": "tester", "task": "Run checks", "background": False},
                },
            },
        ).json()
        assert mcp_spawn["result"]["isError"] is False
        assert mcp_spawn["result"]["structuredContent"]["subagent"]["status"] == "completed"


def test_subagents_cli_commands(tmp_path: Path, monkeypatch):
    app, _ = _make_app(tmp_path)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        run_id = client.post(
            "/api/plugins/code/runs",
            json={"workspace_id": ws_id, "prompt": "CLI subagent test", "engine": "mock", "worktree": False},
        ).json()["id"]

        from aiui_code.client import CodeClient
        from aiui_code.server import build_cli

        def _fake_request(self, method, path, *, query=None, body=None):
            resp = client.request(method, f"/api/plugins/code{path}", params=query, json=body)
            assert resp.status_code < 400, resp.text
            return resp.json()

        monkeypatch.setattr(CodeClient, "_request", _fake_request)
        cli = build_cli()
        runner = CliRunner()

        r1 = runner.invoke(cli, ["subagents", "spawn", run_id, "Check docs", "--name", "docs", "--foreground", "--json"])
        assert r1.exit_code == 0, r1.output
        assert '"status": "completed"' in r1.output

        r2 = runner.invoke(cli, ["subagents", "list", run_id, "--json"])
        assert r2.exit_code == 0, r2.output
        assert '"total_subagents": 1' in r2.output


def test_user_message_auto_forwards_to_running_subagent(tmp_path: Path):
    app, _ = _make_app(tmp_path)
    with TestClient(app) as client:
        ws_id = client.get("/api/plugins/code/workspaces").json()["workspaces"][0]["id"]
        created = client.post(
            "/api/plugins/code/runs",
            json={
                "workspace_id": ws_id,
                "prompt": "Investigate [SUBAGENT:slow-worker=[SLOW] scan logs]",
                "engine": "mock",
                "subagent_mode": "background",
                "worktree": False,
            },
        )
        assert created.status_code == 201
        run_id = created.json()["id"]

        # Wait until main turn completes while background subagent is still running.
        deadline = time.monotonic() + 5.0
        while time.monotonic() < deadline:
            d = client.get(f"/api/plugins/code/runs/{run_id}").json()
            if d["run"]["status"] == "completed" and d["run"]["active_subagents"] == 1:
                break
            time.sleep(0.05)

        # User sends a normal message to the main chat while the sub-agent is still running.
        sent = client.post(
            f"/api/plugins/code/runs/{run_id}/message",
            json={"text": "Also check timeout errors"},
        )
        assert sent.status_code == 200

        # Wait for the sub-agent to finish processing the automatically forwarded update.
        deadline = time.monotonic() + 6.0
        final_detail = {}
        while time.monotonic() < deadline:
            final_detail = client.get(f"/api/plugins/code/runs/{run_id}").json()
            if final_detail["run"]["active_subagents"] == 0 and final_detail["run"]["status"] == "completed":
                break
            time.sleep(0.05)

        event_types = [e["type"] for e in final_detail["events"]]
        assert "subagent.steered" in event_types
        sub = final_detail["subagents"][0]
        assert sub["status"] == "completed"
        assert "Also check timeout errors" in sub["output"]
        assert any(m.get("sender") == "user:auto-forward" for m in sub["messages"])

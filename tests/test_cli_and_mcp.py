"""End-to-end tests for CLI parity, live /ui/control WS events, and MCP (HTTP + stdio)."""

from __future__ import annotations

import json
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from praisonaiui.testing import plugin_test_client
from typer.testing import CliRunner

from aiui_code.plugin import CodePlugin
from aiui_code.server import build_cli


def _free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def _init_repo(repo: Path) -> None:
    repo.mkdir(parents=True, exist_ok=True)
    subprocess.run(["git", "init", "-b", "main"], cwd=repo, check=True, capture_output=True)
    subprocess.run(["git", "config", "user.email", "test@praison.ai"], cwd=repo, check=True)
    subprocess.run(["git", "config", "user.name", "Praison Test"], cwd=repo, check=True)
    (repo / "app.py").write_text("print('v1')\n", encoding="utf-8")
    subprocess.run(["git", "add", "-A"], cwd=repo, check=True)
    subprocess.run(["git", "commit", "-m", "init"], cwd=repo, check=True, capture_output=True)


def test_embedded_http_mcp_and_ui_control_ws(tmp_path: Path):
    """Embedded POST /api/plugins/code/mcp exposes all tools/resources and drives ui.control WS."""
    repo = tmp_path / "mcp-repo"
    _init_repo(repo)
    plug = CodePlugin(state_dir=tmp_path / "state")
    ws = plug.services.workspaces.add(repo)

    with plugin_test_client(plug) as harness:
        c = harness.client

        # 1. MCP initialize
        init_res = c.post(
            "/api/plugins/code/mcp",
            json={"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
        )
        assert init_res.status_code == 200
        assert init_res.json()["result"]["serverInfo"]["name"] == "aiui-code"

        # 2. MCP notifications/initialized returns 202
        notif_res = c.post(
            "/api/plugins/code/mcp",
            json={"jsonrpc": "2.0", "method": "notifications/initialized"},
        )
        assert notif_res.status_code == 202

        # 3. tools/list has full parity including code_ui_control
        tools_res = c.post(
            "/api/plugins/code/mcp",
            json={"jsonrpc": "2.0", "id": 2, "method": "tools/list"},
        )
        tool_names = {t["name"] for t in tools_res.json()["result"]["tools"]}
        assert {
            "code_status",
            "code_list_workspaces",
            "code_start_run",
            "code_get_diff",
            "code_list_approvals",
            "code_resolve_approval",
            "code_ui_control",
        }.issubset(tool_names)

        # 4. resources/read returns live workspaces
        res_read = c.post(
            "/api/plugins/code/mcp",
            json={"jsonrpc": "2.0", "id": 3, "method": "resources/read", "params": {"uri": "code://workspaces"}},
        )
        assert res_read.status_code == 200
        ws_payload = json.loads(res_read.json()["result"]["contents"][0]["text"])
        assert any(w["id"] == ws.id for w in ws_payload["workspaces"])

        # 5. Start a mock run via MCP tools/call
        start_res = c.post(
            "/api/plugins/code/mcp",
            json={
                "jsonrpc": "2.0",
                "id": 4,
                "method": "tools/call",
                "params": {
                    "name": "code_start_run",
                    "arguments": {
                        "workspace_id": ws.id,
                        "prompt": "MCP update [WRITE:app.py=print('from-mcp')]",
                        "engine": "mock",
                        "worktree": True,
                    },
                },
            },
        )
        assert start_res.status_code == 200
        body = start_res.json()["result"]
        assert body["isError"] is False
        run_id = body["structuredContent"]["id"]

        # 6. Verify ui.control broadcasts over global WS
        with c.websocket_connect("/api/plugins/code/ws/events") as sock:
            ctrl = c.post(
                "/api/plugins/code/mcp",
                json={
                    "jsonrpc": "2.0",
                    "id": 5,
                    "method": "tools/call",
                    "params": {
                        "name": "code_ui_control",
                        "arguments": {"run_id": run_id, "tab": "diff"},
                    },
                },
            )
            assert ctrl.status_code == 200
            ev = sock.receive_json()
            while ev["type"] != "ui.control":
                ev = sock.receive_json()
            assert ev["payload"]["run_id"] == run_id
            assert ev["payload"]["tab"] == "diff"

        # 7. Invalid tab rejected with 400 on REST /ui/control
        bad = c.post("/api/plugins/code/ui/control", json={"tab": "invalid-tab"})
        assert bad.status_code == 400


def test_cli_parity_and_stdio_mcp_against_live_server(tmp_path: Path):
    """CLI commands (`aiui code ...`) and stdio MCP server control a live dashboard end-to-end."""
    repo = tmp_path / "cli-repo"
    _init_repo(repo)
    port = _free_port()
    base_url = f"http://127.0.0.1:{port}"

    server_code = f"""
import uvicorn
from pathlib import Path
from aiui_code.server import create_code_app

app = create_code_app(
    workspaces=[Path({str(repo)!r})],
    state_dir=Path({str(tmp_path / 'state')!r}),
)
uvicorn.run(app, host="127.0.0.1", port={port}, log_level="warning")
"""
    proc = subprocess.Popen([sys.executable, "-c", server_code], stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    try:
        deadline = time.monotonic() + 20
        while time.monotonic() < deadline:
            try:
                with urllib.request.urlopen(f"{base_url}/api/plugins/code/health", timeout=1) as r:
                    if r.status == 200:
                        break
            except Exception:
                time.sleep(0.1)
        else:
            out = proc.stdout.read().decode() if proc.stdout else ""
            raise RuntimeError(f"Server failed to start:\n{out}")

        runner = CliRunner()
        cli = build_cli()

        # 1. status & workspaces list
        r_status = runner.invoke(cli, ["status", "--url", base_url, "--json"])
        assert r_status.exit_code == 0, r_status.output
        assert json.loads(r_status.output)["workspaces"] == 1

        r_ws = runner.invoke(cli, ["workspaces", "list", "--url", base_url, "--json"])
        assert r_ws.exit_code == 0, r_ws.output
        ws_id = json.loads(r_ws.output)["workspaces"][0]["id"]

        # 2. runs start --engine mock + watch
        r_start = runner.invoke(
            cli,
            [
                "runs",
                "start",
                ws_id,
                "CLI update [WRITE:app.py=print('from-cli')]",
                "--engine",
                "mock",
                "--focus",
                "--url",
                base_url,
                "--json",
            ],
        )
        assert r_start.exit_code == 0, r_start.output
        run_id = json.loads(r_start.output)["id"]

        r_watch = runner.invoke(cli, ["runs", "watch", run_id, "--interval", "0.1", "--timeout", "10", "--url", base_url])
        assert r_watch.exit_code == 0, r_watch.output
        assert "run.completed" in r_watch.output

        # 3. diff + commit + ui control
        r_diff = runner.invoke(cli, ["diff", run_id, "--url", base_url, "--json"])
        assert r_diff.exit_code == 0, r_diff.output
        assert any(f["path"] == "app.py" for f in json.loads(r_diff.output)["files"])

        r_commit = runner.invoke(cli, ["commit", run_id, "-m", "cli commit", "--url", base_url, "--json"])
        assert r_commit.exit_code == 0, r_commit.output
        assert json.loads(r_commit.output)["committed"] is True

        r_ui = runner.invoke(cli, ["ui", "--run", run_id, "--tab", "inbox", "--url", base_url, "--json"])
        assert r_ui.exit_code == 0, r_ui.output
        assert json.loads(r_ui.output)["dispatched"] is True

        # 4. mcp-config output
        r_cfg = runner.invoke(cli, ["mcp-config", "--url", base_url])
        assert r_cfg.exit_code == 0, r_cfg.output
        cfg = json.loads(r_cfg.output)
        assert cfg["mcpServers"]["aiui-code"]["command"] == "aiui-code"

        # 5. Real stdio MCP JSON-RPC round-trip (single + batch array)
        mcp_requests = (
            json.dumps({"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}}) + "\n"
            + json.dumps({"jsonrpc": "2.0", "method": "notifications/initialized"}) + "\n"
            + json.dumps([
                {"jsonrpc": "2.0", "id": 2, "method": "ping"},
                {"jsonrpc": "2.0", "id": 3, "method": "tools/call", "params": {"name": "code_list_runs", "arguments": {}}},
            ]) + "\n"
        )
        mcp_proc = subprocess.run(
            [sys.executable, "-c", f"from aiui_code.client import CodeClient; from aiui_code.mcp_server import run_stdio_server; run_stdio_server(CodeClient({base_url!r}))"],
            input=mcp_requests,
            capture_output=True,
            text=True,
            timeout=15,
            check=True,
        )
        lines = [json.loads(ln) for ln in mcp_proc.stdout.strip().splitlines() if ln.strip()]
        assert len(lines) == 2
        assert lines[0]["result"]["serverInfo"]["name"] == "aiui-code"
        batch_out = lines[1]
        assert isinstance(batch_out, list) and len(batch_out) == 2
        runs_out = batch_out[1]["result"]["structuredContent"]["runs"]
        assert any(r["id"] == run_id for r in runs_out)
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
            proc.wait()
